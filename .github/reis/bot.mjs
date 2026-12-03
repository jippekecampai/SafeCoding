#!/usr/bin/env node
// Cai, de reisbot van SafeCoding. Draait in GitHub Actions (workflow "reis") bij elke push in
// jouw kopie van de gids. Cai leest voortgang.md, controleert wat er per hoofdstuk te
// controleren valt, en zet de uitkomst en de volgende stap in het issue "Jouw SafeCoding-reis".
//
// Het echte werk doe je met Claude op je laptop; Claude stelt de checkvragen en zet het vinkje.
// Cai kijkt mee vanaf GitHub, zodat jij en je begeleider zien waar je bent.
//
// Geen packages: alleen Node en de GitHub-API met het tijdelijke token van de workflow.
// Dit bestand hoort bij de guardrails: de AI mag het niet wijzigen.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const LABEL = "safecoding-reis";
export const TITEL = "Jouw SafeCoding-reis";
const HIER = dirname(fileURLToPath(import.meta.url));


// Bestanden die er altijd moeten zijn (zelfde lijst als de workflow veiligheid).
export const GUARDRAILS = [
  "CLAUDE.md",
  ".githooks/pre-commit",
  ".githooks/pre-push",
  ".guardrails/guard.mjs",
  ".guardrails/gereedschap.mjs",
  ".guardrails/installeer.mjs",
  ".claude/settings.json",
  ".claude/skills/eerste-keer/SKILL.md",
];

// ---------- voortgang.md lezen ----------

// Geeft de hoofdstukken in volgorde: [{ id: "A1", titel: "...", klaar: true }]
export function leesHoofdstukken(tekst) {
  const uit = [];
  const sectie = String(tekst).split(/^## /m).find((s) => s.startsWith("Hoofdstukken"));
  if (!sectie) return uit;
  for (const m of sectie.matchAll(/^- \[( |x|X)\] (\d+|A\d+)\. (.+)$/gm)) {
    uit.push({ id: m[2], titel: m[3].trim(), klaar: m[1] !== " " });
  }
  return uit;
}

// Waarde achter "- Label:" in voortgang.md (leeg = "").
export function veld(tekst, label) {
  const re = new RegExp(`^- ${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^:\\n]*:[ \\t]*(.*)$`, "m");
  return (String(tekst).match(re)?.[1] || "").trim();
}

// Regels in een sectie die geen commentaar of lege regel zijn.
export function inhoudVanSectie(tekst, kop) {
  const sectie = String(tekst).split(/^## /m).find((s) => s.startsWith(kop));
  if (!sectie) return [];
  return sectie
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .slice(1)
    .map((r) => r.trim())
    .filter(Boolean);
}

// ---------- de controles per hoofdstuk ----------

// repo = { lees(pad) -> tekst|null, bestanden: [paden in Git] }
// Geeft [{ wat, ok, oplossing, ernstig }]. Alleen een ernstige ✗ houdt de volgende stap tegen.
export function controles(id, repo) {
  const v = repo.lees("voortgang.md") || "";
  const uit = [];
  const c = (ok, wat, oplossing, ernstig = true) => uit.push({ ok: !!ok, wat, oplossing, ernstig });

  c(true, `Hoofdstuk ${id} is afgevinkt in \`voortgang.md\``, "");
  const mist = GUARDRAILS.filter((f) => !repo.bestanden.includes(f));
  c(mist.length === 0, "De guardrails staan er allemaal", `Terugzetten: ${mist.map((f) => `\`${f}\``).join(", ")} (vraag je begeleider)`);
  const geheim = repo.bestanden.filter((f) => /(^|\/)\.env(\.(?!example$)[^/]*)?$|\.(pem|key|pfx|p12)$/i.test(f));
  c(geheim.length === 0, "Geen `.env` of sleutelbestand in Git", `Uit Git halen (\`git rm --cached ${geheim[0] || ".env"}\`) en het geheim vervangen: het is gelekt`);

  if (id === "0") {
    c(veld(v, "Naam"), "Je naam staat in \"Over mij\"", "Vraag Claude: \"vul mijn profiel in voortgang.md aan\"");
    c(/\b(azure|dashboard)\b/i.test(veld(v, "Route")), "Je route is gekozen (azure of dashboard)", "Vraag Claude welke route bij je past en laat hem die in `voortgang.md` zetten");
  } else {
    c(inhoudVanSectie(v, "Wat de AI over mij leert").length > 0, "Claude schreef op wat hij over je leerde", "Zeg tegen Claude: \"schrijf in voortgang.md wat je over mij leerde\"", false);
  }
  if (id === "2") {
    c(repo.bestanden.includes(".env.example"), "`.env.example` staat er (de namen, zonder waarden)", "Zet `.env.example` terug uit de gids");
    c(/^\.env$/m.test(repo.lees(".gitignore") || ""), "`.gitignore` houdt `.env` buiten Git", "Zet de regel `.env` terug in `.gitignore`");
  }
  if (id === "A6") {
    c(repo.bestanden.some((f) => f.endsWith(".bicep")), "Er staat een Bicep-bestand in je repo", "Commit en push je `.bicep`-bestand");
  }
  if (id === "5") {
    const pkg = repo.lees("package.json") || "";
    const tests = /"test"\s*:/.test(pkg) || repo.bestanden.some((f) => /(^|\/)(test_[^/]+\.py|[^/]+\.test\.[cm]?[jt]sx?)$/.test(f) && !/^\.(guardrails|github)\//.test(f));
    c(tests, "Er staan tests in je repo", "Commit en push je tests");
  }
  return uit;
}

export const geslaagd = (lijst) => lijst.every((x) => x.ok || !x.ernstig);

export function tabel(lijst) {
  const rijen = lijst.map((x) => `| ${x.wat} | ${x.ok ? "✅" : x.ernstig ? "❌" : "⚠️"} |`);
  const tips = lijst.filter((x) => !x.ok).map((x) => `- **${x.wat}**: ${x.oplossing}`);
  return ["| Controle | |", "|---|:-:|", ...rijen, ...(tips.length ? ["", "**Oplossen:**", ...tips] : [])].join("\n");
}

// ---------- de kaarten ----------

// stappen.md: per hoofdstuk een blok dat begint met <!-- kaart: ID -->
export function leesKaarten(tekst) {
  const kaarten = {};
  const delen = String(tekst).split(/^<!-- kaart: (\w+) -->\s*$/m);
  for (let i = 1; i < delen.length; i += 2) kaarten[delen[i]] = delen[i + 1].trim();
  return kaarten;
}

const vul = (tekst, vars) => tekst.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");

export function eindtoetsLink(claudeMd) {
  const regel = String(claudeMd).split("\n").find((r) => /\*\*eindtoets(:\*\*|\*\*:)/i.test(r)) || "";
  return regel.match(/https:\/\/claude\.ai\/artifact\/[A-Za-z0-9_-]+/)?.[0] || "";
}

const merk = (soort, id) => `<!-- reis:${soort}=${id} -->`;
export function merktekens(comments) {
  const m = new Map();
  for (const c of comments) for (const x of String(c.body).matchAll(/<!-- reis:(\w+)=([\w-]+) -->/g)) m.set(`${x[1]}=${x[2]}`, c.id);
  return m;
}

// ---------- de beslissing (zonder netwerk, zodat hij te testen is) ----------

// Geeft een lijst acties: { doe: "nieuw", body } of { doe: "bijwerken", id, body } of { doe: "sluiten" }
export function plan({ voortgang, merken, kaarten, repo, vars }) {
  const acties = [];
  const hfd = leesHoofdstukken(voortgang);
  if (hfd.length === 0) return acties;
  for (const h of hfd) {
    if (!h.klaar) break;
    if (merken.has(`klaar=${h.id}`)) continue;
    const lijst = controles(h.id, repo);
    const oud = merken.get(`check=${h.id}`);
    if (geslaagd(lijst)) {
      const body = `${merk("klaar", h.id)}\n### ${h.id === "0" ? "Hoofdstuk 0" : `Hoofdstuk ${h.id}`} gecontroleerd: ${h.titel}\n\n${tabel(lijst)}\n\nGoed gedaan, @${vars.login}!`;
      acties.push(oud ? { doe: "bijwerken", id: oud, body } : { doe: "nieuw", body });
    } else {
      const body = `${merk("check", h.id)}\n### Hoofdstuk ${h.id} nog niet helemaal: ${h.titel}\n\n${tabel(lijst)}\n\nLos het op, commit en push opnieuw: ik controleer het zo vaak als nodig.`;
      acties.push(oud ? { doe: "bijwerken", id: oud, body } : { doe: "nieuw", body });
      return acties;
    }
  }
  const volgende = hfd.find((h) => !h.klaar);
  if (volgende) {
    if (!merken.has(`kaart=${volgende.id}`)) {
      const kaart = kaarten[volgende.id] || `## Hoofdstuk ${volgende.id}: ${volgende.titel}\n\nOpen je repo in Claude en zeg **verder met de reis**.`;
      acties.push({ doe: "nieuw", body: `${merk("kaart", volgende.id)}\n${vul(kaart, vars)}\n\n${vul(kaarten.voet || VOET, vars)}` });
    }
  } else if (!merken.has("einde=reis")) {
    acties.push({ doe: "nieuw", body: `${merk("einde", "reis")}\n${vul(kaarten.einde || "## Klaar!", vars)}` });
    acties.push({ doe: "sluiten" });
  }
  return acties;
}

export function welkom(kaarten, vars, link, start = "") {
  const tekst = vul(kaarten.welkom || "Hoi @{{login}}, je SafeCoding-reis staat klaar.", vars);
  return `${merk("welkom", vars.login)}\n${tekst}${start ? `\n\n${start}` : ""}${link ? `\n\nJe volgende stap: ${link}` : ""}`;
}

// Voor wie de tekst van het issue is (de @naam in de eerste kop), in kleine letters.
export const welkomVoor = (body) => (String(body || "").match(/^# [^\n]*@([A-Za-z0-9-]+)/m)?.[1] || "").toLowerCase();

// De tekst van het issue: welkom en meteen "Start hier" (stap 0), zodat de eerste mail zegt wat
// je moet doen. Het merkteken zorgt dat stap 0 niet nog eens als reactie komt.
export function introTekst(kaarten, vars) {
  const start = `${merk("kaart", "0")}\n${vul(kaarten["0"] || "", vars)}`;
  return vul(kaarten.intro || "Welkom @{{login}}!\n\n{{start}}", { ...vars, start }).replace(/\n{3,}/g, "\n\n");
}

export const VOET = `---
> **Zo werk je deze stap af:** open je repo in Claude en zeg **verder met de reis**. Claude legt uit, jij doet het, en Claude stelt de checkvragen. Is het hoofdstuk af, dan zet Claude het vinkje in \`voortgang.md\`. Commit en push dat op je branch: ik controleer het en zet hier de volgende stap neer.`;

// ---------- GitHub ----------

async function gh(pad, { method = "GET", body } = {}) {
  const r = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}${pad}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok && !(method === "POST" && pad.endsWith("/labels") && r.status === 422)) {
    throw new Error(`GitHub ${method} ${pad.split("?")[0]}: ${r.status}`);
  }
  return r.status === 204 ? null : r.json();
}

// Een GitHub-gebruikersnaam, of "" als het er geen is.
export const gebruiker = (x) => (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(String(x || "").trim()) ? String(x).trim() : "");

// Wie de reis maakt: de repo-variabele LEERLING (gezet door scripts/cursus-starten.mjs),
// anders wie pushte (wie zelf op "Start je reis" klikte).
export function wieIsWie(env) {
  return { leerling: gebruiker(env.LEERLING) || gebruiker(env.GITHUB_ACTOR), begeleider: gebruiker(env.BEGELEIDER) };
}

async function hoofd() {
  const repoNaam = process.env.GITHUB_REPOSITORY;
  const { leerling: login, begeleider } = wieIsWie(process.env);
  const root = process.cwd();
  const lees = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null);
  const bestanden = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const voortgang = lees("voortgang.md");
  if (!voortgang) return console.log("Geen voortgang.md: niets te doen.");
  const kaarten = leesKaarten(readFileSync(join(HIER, "stappen.md"), "utf8"));
  const vars = {
    login,
    repo: repoNaam,
    naam: repoNaam.split("/")[1],
    issues: `${process.env.GITHUB_SERVER_URL || "https://github.com"}/${repoNaam}/issues`,
    eindtoets: eindtoetsLink(lees("CLAUDE.md")) || eindtoetsLink(lees(".claude/skills/reis/SKILL.md")) || "(vraag je begeleider om de link)",
    begeleider: begeleider ? `@${begeleider}` : "je begeleider",
    wie: begeleider && begeleider.toLowerCase() !== login.toLowerCase() ? `@${begeleider} heeft de cursus SafeCoding voor je klaargezet.` : "",
  };

  await gh(`/repos/${repoNaam}/labels`, { method: "POST", body: { name: LABEL, color: "8EE6B5", description: "Je voortgang in de SafeCoding-gids" } });
  const bestaand = await gh(`/repos/${repoNaam}/issues?labels=${LABEL}&state=all&per_page=10`);
  let issue = bestaand.find((i) => !i.pull_request && i.user?.login === "github-actions[bot]");
  if (issue?.state === "closed") return console.log(`Reis is al afgerond (#${issue.number}).`);
  const intro = introTekst(kaarten, vars);
  if (!issue) {
    // Zonder toewijzing: GitHub weigert het issue als de leerling de uitnodiging nog niet accepteerde.
    issue = await gh(`/repos/${repoNaam}/issues`, { method: "POST", body: { title: TITEL, labels: [LABEL], body: intro } });
    console.log(`Issue #${issue.number} aangemaakt.`);
  }
  // Het issue hoort bij de leerling: dan krijgt hij elke stap als mail van GitHub.
  // Heeft hij de uitnodiging nog niet geaccepteerd, dan lukt toewijzen nog niet: dan bij de
  // volgende run opnieuw (Cai draait bij elke push en bij elke handmatige start).
  let nieuwToegewezen = false;
  const isLeerling = (a) => a.login.toLowerCase() === login.toLowerCase();
  if (!issue.assignees?.some(isLeerling)) {
    const r = await gh(`/repos/${repoNaam}/issues/${issue.number}/assignees`, { method: "POST", body: { assignees: [login] } });
    if (r.assignees?.some(isLeerling)) nieuwToegewezen = true;
    else console.log(`@${login} heeft (nog) geen toegang; toewijzen lukt na het accepteren van de uitnodiging.`);
  }
  // De tekst van het issue hoort bij de leerling, ook als hij de uitnodiging nog niet accepteerde
  // (de eerste run kan draaien voordat LEERLING gezet is). Bijwerken stuurt geen mail.
  if (welkomVoor(issue.body) !== login.toLowerCase()) {
    await gh(`/repos/${repoNaam}/issues/${issue.number}`, { method: "PATCH", body: { body: intro } });
    issue.body = intro;
  }
  const comments = [];
  for (let p = 1; p < 20; p++) {
    const pagina = await gh(`/repos/${repoNaam}/issues/${issue.number}/comments?per_page=100&page=${p}`);
    comments.push(...pagina.filter((c) => c.user?.login === "github-actions[bot]"));
    if (pagina.length < 100) break;
  }
  // De tekst van het issue zelf bevat stap 0 (Start hier): die telt als kaart 0.
  const merken = merktekens([{ id: null, body: issue.body || "" }, ...comments]);
  const acties = plan({ voortgang, merken, kaarten, repo: { lees, bestanden }, vars });
  // Kwamen er al kaarten voordat de leerling erbij kwam (de kopie werd gemaakt voordat
  // LEERLING gezet was), dan een welkomstbericht: met Start hier als hij nog moet beginnen,
  // anders met een link naar waar hij is.
  // Begon de leerling zelf (Start je reis), dan kreeg hij de tekst van het issue al: geen welkom.
  const zelfBegonnen = login.toLowerCase() === gebruiker(process.env.GITHUB_ACTOR).toLowerCase();
  if (nieuwToegewezen && !zelfBegonnen && !merken.has(`welkom=${login}`)) {
    const laatste = [...comments].reverse().find((c) => /<!-- reis:kaart=/.test(c.body));
    const start = merken.has("klaar=0") ? "" : vul(kaarten["0"] || "", vars);
    acties.unshift({ doe: "nieuw", body: welkom(kaarten, vars, start ? "" : laatste?.html_url, start) });
  }
  for (const a of acties) {
    if (a.doe === "nieuw") await gh(`/repos/${repoNaam}/issues/${issue.number}/comments`, { method: "POST", body: { body: a.body } });
    else if (a.doe === "bijwerken") await gh(`/repos/${repoNaam}/issues/comments/${a.id}`, { method: "PATCH", body: { body: a.body } });
    else if (a.doe === "sluiten") await gh(`/repos/${repoNaam}/issues/${issue.number}`, { method: "PATCH", body: { state: "closed", state_reason: "completed" } });
  }
  console.log(`${acties.length} actie(s) in #${issue.number}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  hoofd().catch((e) => {
    console.error(String(e.message || e));
    process.exitCode = 1;
  });
}
