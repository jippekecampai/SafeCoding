#!/usr/bin/env node
// Voor de begeleider: zet de nieuwste versie van de gids in elke cursus (elke kopie die met
// scripts/cursus-starten.mjs of "Start je reis" van deze gids is gemaakt). Draai het in de map
// van jullie gids, bijgewerkt (git pull), met de GitHub CLI ingelogd als de eigenaar van de kopieën.
//
//   node scripts/cursus-bijwerken.mjs               (dry run: welke kopieën, welke bestanden)
//   node scripts/cursus-bijwerken.mjs --uitvoeren   (doet het echt)
//
// Alleen de bestanden van de gids gaan mee (regels, skills, guardrails, Cai, de lessen). Het werk
// van de collega, zijn voortgang.md, besluiten.md en zijn eigen bestanden blijven staan.
// Per kopie: een branch "gids-bijwerken" met de nieuwe versie, die op GitHub in main wordt
// gemerged. Claude haalt hem bij de collega op aan het begin van de volgende sessie.

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Mappen die helemaal van de gids zijn: ook verwijderde bestanden gaan mee.
export const GIDS_MAPPEN = [".claude/skills/", ".claude/agents/", ".claude/commands/", ".guardrails/", ".githooks/", ".github/reis/", "docs/", "oefeningen/", "toets/", "azure/"];
// Losse bestanden van de gids: alleen bijwerken of toevoegen.
export const GIDS_BESTANDEN = ["CLAUDE.md", "README.md", ".gitattributes", ".claude/settings.json", "scripts/starten.mjs", "scripts/cursus-starten.mjs", "scripts/cursus-starten.test.mjs", "scripts/cursus-bijwerken.mjs", "scripts/cursus-bijwerken.test.mjs", "scripts/guardrails-installeren.ps1", "scripts/guardrails-installeren.sh", "scripts/tenant-instellen.mjs", "scripts/tenant-instellen.test.mjs"];
// Workflows van de gids (een eigen workflow van de collega blijft staan).
const isGidsWorkflow = (p) => /^\.github\/workflows\/(veiligheid|reis|spiegel)\.yml$/.test(p);

export const isGids = (p) => GIDS_BESTANDEN.includes(p) || GIDS_MAPPEN.some((m) => p.startsWith(m)) || isGidsWorkflow(p);

// Wat er in een kopie verandert. gids/kopie: { pad: blob-sha }.
export function verschil(gids, kopie) {
  const nieuw = [], gewijzigd = [], weg = [];
  for (const [p, sha] of Object.entries(gids)) {
    if (!isGids(p)) continue;
    if (!(p in kopie)) nieuw.push(p);
    else if (kopie[p] !== sha) gewijzigd.push(p);
  }
  for (const p of Object.keys(kopie)) {
    if (GIDS_MAPPEN.some((m) => p.startsWith(m)) && !(p in gids)) weg.push(p);
  }
  return { nieuw, gewijzigd, weg, totaal: nieuw.length + gewijzigd.length + weg.length };
}

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trim();
const gh = (...a) => run("gh", a);
// Git met het token van de GitHub CLI (de eigenaar van de kopieën), zonder iets globaal te wijzigen.
const git = (...a) => run("git", ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", ...a]);

function bomen(ref) {
  const uit = {};
  for (const regel of git("ls-tree", "-r", ref).split("\n").filter(Boolean)) {
    const [meta, pad] = regel.split("\t");
    uit[pad] = meta.split(" ")[2];
  }
  return uit;
}

function kopieen(template) {
  const owner = template.split("/")[0];
  const namen = JSON.parse(gh("repo", "list", owner, "--limit", "500", "--json", "name")).map((r) => r.name);
  const uit = [];
  for (const naam of namen) {
    if (`${owner}/${naam}` === template) continue;
    try {
      const bron = gh("api", `repos/${owner}/${naam}`, "--jq", ".template_repository.full_name // \"\"");
      const gearchiveerd = gh("api", `repos/${owner}/${naam}`, "--jq", ".archived") === "true";
      if (bron.toLowerCase() === template.toLowerCase() && !gearchiveerd) uit.push(`${owner}/${naam}`);
    } catch {
      /* geen toegang: overslaan */
    }
  }
  return uit;
}

function hoofd(argv) {
  const uitvoeren = argv.includes("--uitvoeren");
  let template;
  try {
    template = gh("repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner");
  } catch {
    console.error("De GitHub CLI werkt hier niet. Log in (gh auth login) en draai dit in de map van jullie gids.");
    return 1;
  }
  if (run("git", ["status", "--porcelain"])) {
    console.error("Er staan nog wijzigingen in deze map. Commit of verwijder ze eerst: alleen de versie op GitHub gaat mee.");
    return 1;
  }
  git("fetch", "-q", "origin", "main");
  const gidsRef = "origin/main";
  const gids = bomen(gidsRef);
  const versie = git("rev-parse", "--short", gidsRef);
  const lijst = kopieen(template);
  console.log(`Gids ${template} (versie ${versie}): ${lijst.length} cursus(sen)${uitvoeren ? "" : " (dry run: er verandert niets)"}\n`);

  let fouten = 0;
  for (const repo of lijst) {
    const remote = `kopie-${repo.split("/")[1]}`;
    try {
      try { git("remote", "remove", remote); } catch {}
      git("remote", "add", remote, `https://github.com/${repo}.git`);
      git("fetch", "-q", remote, "main");
      const v = verschil(gids, bomen(`${remote}/main`));
      if (v.totaal === 0) {
        console.log(`${repo}: al bij`);
        continue;
      }
      console.log(`${repo}: ${v.gewijzigd.length} gewijzigd, ${v.nieuw.length} nieuw, ${v.weg.length} weg`);
      for (const p of [...v.gewijzigd.map((x) => `  ~ ${x}`), ...v.nieuw.map((x) => `  + ${x}`), ...v.weg.map((x) => `  - ${x}`)].slice(0, 12)) console.log(p);
      if (v.totaal > 12) console.log(`  ... en ${v.totaal - 12} meer`);
      if (!uitvoeren) continue;

      // Een losse werkmap, zodat deze map en zijn branch ongemoeid blijven.
      const tak = `gids-bijwerken-${versie}`;
      const werk = resolve(run("git", ["rev-parse", "--git-common-dir"]), `../.cursus-bijwerken-${repo.split("/")[1]}`);
      try { git("worktree", "remove", "--force", werk); } catch {}
      git("worktree", "add", "-q", "-B", tak, werk, `${remote}/main`);
      const g = (...a) => git("-C", werk, ...a);
      const teHalen = [...v.gewijzigd, ...v.nieuw];
      for (let i = 0; i < teHalen.length; i += 100) g("checkout", gidsRef, "--", ...teHalen.slice(i, i + 100));
      for (let i = 0; i < v.weg.length; i += 100) g("rm", "-q", "--", ...v.weg.slice(i, i + 100));
      g("-c", "user.name=SafeCoding", "-c", "user.email=safecoding@users.noreply.github.com", "commit", "-q", "-m", `Gids bijgewerkt naar versie ${versie}`);
      g("push", "-q", remote, `${tak}:${tak}`);
      gh("api", "--method", "POST", `repos/${repo}/merges`, "-f", "base=main", "-f", `head=${tak}`, "-f", `commit_message=Gids bijgewerkt naar versie ${versie}`);
      gh("api", "--method", "DELETE", `repos/${repo}/git/refs/heads/${tak}`);
      git("worktree", "remove", "--force", werk);
      console.log("  ok: bijgewerkt");
    } catch (e) {
      fouten++;
      console.error(`  lukte niet: ${String(e.stderr || e.message).split("\n")[0]}`);
    } finally {
      try { git("remote", "remove", remote); } catch {}
    }
  }
  if (!uitvoeren && lijst.length) console.log("\nKlopt dit? Draai hetzelfde commando met --uitvoeren erachter.");
  return fouten ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = hoofd(process.argv.slice(2));
