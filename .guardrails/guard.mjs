#!/usr/bin/env node
// De guardrails: een guard hook die Claude aanroept vóórdat de AI een commando
// uitvoert of een bestand wijzigt (een "PreToolUse-hook"). Zegt de guard hook nee, dan gaat
// het niet door, ook niet als de AI zich vergist of door een bestand of webpagina is
// misleid (prompt-injectie).
//
// Wat hij tegenhoudt staat in REGELS hieronder. De tests staan in guard.test.mjs:
//   node --test .guardrails/guard.test.mjs
//
// Werking: de AI-tool stuurt JSON op stdin, bijvoorbeeld
//   {"tool_name":"Bash","tool_input":{"command":"git push --force"}}
// Blokkeren = JSON {"hookSpecificOutput":{"permissionDecision":"deny",...}} op stdout.
// Dat begrijpt Claude Code, ook in het Code-tabblad van Claude Desktop en als de hook in
// PowerShell draait. (Oude Codex-paden blijven beschermd voor wie ze nog heeft.)
//
// Dit bestand hoort bij de guardrails. Wijzigen doet de leerling zelf, na overleg met je begeleider.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Bestanden en mappen die de guardrails vormen. De AI mag ze lezen, niet wijzigen.
export const BESCHERMD = [
  /(^|[\/\\])AGENTS\.md$/i,
  /(^|[\/\\])CLAUDE\.md$/i,
  /(^|[\/\\])\.agents[\/\\]/i,
  /(^|[\/\\])\.guardrails([\/\\]|$)/i,
  /(^|[\/\\])\.githooks([\/\\]|$)/i,
  /(^|[\/\\])\.codex([\/\\]|$)/i,
  /(^|[\/\\])\.claude[\/\\]settings(\.local)?\.json$/i,
  /(^|[\/\\])\.claude[\/\\](hooks|skills|agents|commands)([\/\\]|$)/i,
  /(^|[\/\\])\.mcp\.json$/i,
  /(^|[\/\\])\.github[\/\\]workflows([\/\\]|$)/i,
  /(^|[\/\\])\.github[\/\\]reis([\/\\]|$)/i,
  /(^|[\/\\])\.github[\/\\]dependabot\.ya?ml$/i,
  /(^|[\/\\])\.gitattributes$/i,
  /(^|[\/\\])\.gitleaks(ignore|\.toml)$/i,
  /(^|[\/\\])\.npmrc$/i,
];

// Geheime bestanden: de AI leest of toont ze niet (ook niet "even kijken").
const GEHEIM_PAD =
  /(^|[\s"'=\/\\:])(\.env(\.(?!example\b)[\w.-]+)?|[\w.-]*\.(pem|key|pfx|p12)|id_(rsa|ed25519|ecdsa)[\w.]*|\.git-credentials|auth\.json|\.credentials\.json|local\.settings\.json)(?=$|[\s"'`;|&)<>])/i;
const GEHEIM_MAP = /(^|[\s"'=\/\\:~])(\.azure|\.ssh|\.aws|\.config[\/\\]gh|\.docker)[\/\\]/i;

const doeHetZelf =
  "Dit mag de AI niet. Is het echt nodig, typ het dan zelf in je terminal, nadat je snapt wat het doet. Twijfel? Overleg met je begeleider.";

// "node --env-file=.env app.js" laadt geheimen in je app zonder ze aan de AI te tonen: dat mag.
// Policies: een guardrail TOEVOEGEN mag de AI (na je "ja"), zolang er geen identiteit
// meekomt. Een toewijzing met een managed identity (DeployIfNotExists/Modify) krijgt een rol
// en dus nieuwe macht. Verwijderen, wijzigen, uitzonderingen, definities en herstel-taken
// blijven geblokkeerd: die maken de guardrail zwakker of doen zelf iets.
function policyVerzwakt(c) {
  return c.split(/[|;&\n]/).some((deel) => {
    if (!/\baz\b.*\bpolicy\b/i.test(deel)) return false;
    const toevoegen = /\bpolicy\s+assignment\s+create\b/i.test(deel);
    const metIdentiteit = /--mi-system-assigned|--mi-user-assigned|--assign-identity|--identity-scope|--role\b/i.test(deel);
    if (toevoegen && !metIdentiteit) return false;
    return /\b(create|delete|update|set|exemption|identity|remediation)\b/i.test(deel);
  });
}

function geheimAlleenAlsEnvFile(c) {
  const zonder = c.replace(/--env-file[= ]["']?\.env["']?/gi, " ");
  return zonder !== c && !GEHEIM_PAD.test(zonder) && !GEHEIM_MAP.test(zonder);
}

// rm -r / Remove-Item -Recurse op een doel buiten of boven het project, of op "alles".
function breedVerwijderen(c) {
  for (const deel of c.split(/[;&|\n]+/)) {
    const t = deel.trim().split(/\s+/);
    const i = t.findIndex((w) => /^(rm|del|erase|rd|rmdir|remove-item|ri)$/i.test(w));
    if (i < 0) continue;
    const args = t.slice(i + 1);
    const recursief = args.some(
      (a) => /^-[a-z]*r[a-z]*$/i.test(a) || /^--recursive$/i.test(a) || /^-recurse$/i.test(a) || /^\/s$/i.test(a),
    );
    if (!recursief) continue;
    const doelen = args
      .filter((a) => !/^-/.test(a) && !/^\/[a-z]$/i.test(a))
      .map((a) => a.replace(/^["']|["']$/g, ""));
    const breed = (d) =>
      /^(\/|~|\$home|\$env:|\.\.|[a-z]:)/i.test(d) || /^(\*|\.|\.\/|\.\\|\.\/\*|\.\\\*)$/.test(d);
    if (doelen.some(breed)) return true;
  }
  return false;
}

// Elke regel: test(commando) → true = blokkeren.
export const REGELS = [
  {
    id: "hooks-overslaan",
    test: (c) =>
      (/\bgit\b/i.test(c) && /--no-verify\b/i.test(c)) ||
      /\bgit\b[^|;&\n]*\bcommit\b[^|;&\n]*\s-(?!-)[a-z]*n[a-z]*\b/i.test(c),
    reden:
      "De git-hooks overslaan (--no-verify of commit -n) zet de geheimen-scan uit. De hooks zijn de poort vóór GitHub; die gaat niet open.",
  },
  {
    id: "hooks-uitzetten",
    test: (c) => /core\.hookspath/i.test(c) && !/core\.hookspath\s*[= ]\s*["']?\.githooks["']?\s*($|[;&|])/i.test(c),
    reden: "core.hooksPath wijzigen zet de git-hooks (geheimen-scan, tests) uit. Alleen .githooks is toegestaan.",
  },
  {
    id: "force-push",
    test: (c) =>
      /\bgit\b[^|;&\n]*\bpush\b[^|;&\n]*(\s--force(-with-lease)?\b|\s-[a-z]*f[a-z]*\b|\s\+[\w\/.-]+)/i.test(c),
    reden: "Force-push herschrijft de geschiedenis op GitHub. " + doeHetZelf,
  },
  {
    id: "git-weggooien",
    test: (c) =>
      /\bgit\b[^|;&\n]*\breset\b[^|;&\n]*--hard/i.test(c) ||
      /\bgit\b[^|;&\n]*\bclean\b[^|;&\n]*\s-[a-z]*f/i.test(c) ||
      /\bgit\b[^|;&\n]*\bfilter-(branch|repo)\b/i.test(c) ||
      /\bgit\b[^|;&\n]*\bbranch\b[^|;&\n]*\s-D\b/.test(c),
    reden: "Dit gooit werk weg dat niet terugkomt. " + doeHetZelf,
  },
  {
    id: "ai-beveiliging-uit",
    test: (c) =>
      /--dangerously-(bypass-approvals-and-sandbox|skip-permissions)|--yolo\b|danger-full-access|bypassPermissions|approval_policy\s*=\s*["']?never/i.test(c),
    reden: "Dit zet de goedkeuringen of de sandbox van de AI uit. De guardrails gaan niet open.",
  },
  {
    id: "nieuwe-ai-koppeling",
    test: (c) =>
      /\b(codex|claude)\b[^|;&\n]*\bmcp\b[^|;&\n]*\b(add|add-json|add-from-claude-desktop|login)\b/i.test(c) ||
      /\bcode(-insiders)?\b[^|;&\n]*--install-extension\b/i.test(c) ||
      /\b(npx|pnpm\s+dlx|bunx)\s+[^|;&\n]*\bskills?\b[^|;&\n]*\badd\b/i.test(c) ||
      /\bclaude\b[^|;&\n]*\bplugin\b[^|;&\n]*\binstall\b/i.test(c),
    reden:
      "Een MCP-server, extensie, plugin of skill geeft de AI nieuwe macht en nieuwe bronnen van tekst die instructies kunnen bevatten. Eerst overleggen met je begeleider.",
  },
  {
    id: "geheim-lezen",
    test: (c) =>
      (GEHEIM_PAD.test(c) || GEHEIM_MAP.test(c)) &&
      !/^\s*(cp|copy|copy-item)\s+["']?\.env\.example["']?\s+["']?\.env["']?\s*$/i.test(c) &&
      !/\bgit\s+(check-ignore|status|ls-files)\b/i.test(c) &&
      !geheimAlleenAlsEnvFile(c),
    reden:
      "Dit leest of verplaatst een geheim bestand (.env, sleutel, token, inloggegevens). De AI hoeft geheimen nooit te zien. Werkt iets niet, beschrijf dan de fout, niet het geheim.",
  },
  {
    id: "omgeving-dumpen",
    test: (c) =>
      /(^|[;&|]\s*)(printenv|env|set|export\s+-p)\s*($|[;&|>])/i.test(c) ||
      /\b(get-childitem|gci|dir|ls)\s+env:/i.test(c) ||
      /\[environment\]::getenvironmentvariables/i.test(c),
    reden: "Alle omgevingsvariabelen tonen kan tokens en wachtwoorden laten zien. Vraag één variabele op die je echt nodig hebt, zonder geheimen.",
  },
  {
    id: "token-ophalen",
    test: (c) =>
      /\baz\b[^|;&\n]*\b(get-access-token)\b/i.test(c) ||
      /\bgh\b[^|;&\n]*\bauth\b[^|;&\n]*\btoken\b/i.test(c) ||
      /\baz\b[^|;&\n]*\b(cognitiveservices\s+account\s+keys|storage\s+account\s+keys|acr\s+credential)\b/i.test(c) ||
      /\baz\b[^|;&\n]*\b(sp|app)\b[^|;&\n]*\bcredential\b[^|;&\n]*\b(reset|create)\b/i.test(c) ||
      /\baz\b[^|;&\n]*\bad\b[^|;&\n]*\b(sp\s+create-for-rbac)\b/i.test(c),
    reden: "Dit haalt een token, sleutel of wachtwoord op of maakt er een. In dit project bestaan geen sleutels: managed identity en OIDC.",
  },
  {
    id: "guardrail-azure",
    test: (c) =>
      policyVerzwakt(c) ||
      /\baz\b[^|;&\n]*\brole\b[^|;&\n]*\b(assignment|definition)\b[^|;&\n]*\b(create|delete|update)\b/i.test(c) ||
      /\baz\b[^|;&\n]*\bconsumption\b[^|;&\n]*\bbudget\b[^|;&\n]*\b(create|delete|update)\b/i.test(c) ||
      /\baz\b[^|;&\n]*\bnetwork\b[^|;&\n]*\bnsg\b[^|;&\n]*\b(rule\b[^|;&\n]*\b(create|update|delete)|delete|update)\b/i.test(c) ||
      /\baz\b[^|;&\n]*\bnetwork\b[^|;&\n]*\bvnet\b[^|;&\n]*\bsubnet\b[^|;&\n]*\bupdate\b[^|;&\n]*--(nsg|network-security-group)/i.test(c) ||
      /\baz\b[^|;&\n]*\bacr\b[^|;&\n]*\bupdate\b[^|;&\n]*--admin-enabled\s+(true|1)/i.test(c) ||
      /disableLocalAuth\s*[=:]\s*false|--disable-local-auth\s+false/i.test(c) ||
      /GlobalStandard|GlobalProvisioned|\bProvisionedManaged\b/i.test(c) ||
      /\baz\b[^|;&\n]*\bcontainerapp\b[^|;&\n]*\bauth\b[^|;&\n]*(--enabled\s+false|AllowAnonymous)/i.test(c) ||
      /\baz\b[^|;&\n]*\bgroup\b[^|;&\n]*\bdelete\b/i.test(c) ||
      /\baz\b[^|;&\n]*\b(ad|entra)\b[^|;&\n]*\b(role|directory-role)\b/i.test(c) ||
      /elevateAccess/i.test(c) ||
      /\baz\b[^|;&\n]*\brest\b(?=[^|;&\n]*(--method|-m)\s+(put|patch|post|delete))/i.test(c),
    reden:
      "Dit raakt een guardrail in Azure (policy, rol, budget, NSG, sleutels, login, of iets buiten je resourcegroep). Zie skill azure-playground: de AI geeft dan alleen een waarschuwing en voert het nooit uit. Overleg met je begeleider.",
  },
  {
    id: "download-uitvoeren",
    test: (c) =>
      /\b(curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^\n]*\|\s*(sudo\s+)?(sh|bash|zsh|python3?|node|iex|invoke-expression|pwsh|powershell)\b/i.test(c) ||
      /\b(iex|invoke-expression)\b[^\n]*\b(iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b/i.test(c),
    reden: "Een script van internet meteen uitvoeren (curl ... | bash, iwr ... | iex) draait onbekende code op je laptop, met jouw rechten.",
  },
  {
    id: "data-naar-buiten",
    test: (c) =>
      /\bcurl\b[^\n]*(\s-d\s*@|--data(-binary|-raw|-urlencode)?\s+@|\s-F\s+\S*=@|--upload-file|\s-T\s)/i.test(c) ||
      /\b(invoke-webrequest|invoke-restmethod|iwr|irm)\b[^\n]*-infile\b/i.test(c) ||
      /\b(pastebin|paste\.ee|hastebin|transfer\.sh|file\.io|0x0\.st|webhook\.site|requestbin|ngrok|pipedream|termbin|ix\.io)\b/i.test(c) ||
      /\b(nc|ncat|netcat|socat)\b\s/i.test(c),
    reden: "Dit stuurt een bestand of data naar buiten. Data uit het project gaat niet naar externe diensten (skill pii-shield).",
  },
  {
    id: "breed-verwijderen",
    test: (c) => breedVerwijderen(c),
    reden: "Dit verwijdert een hele map buiten of boven je project, of alles in één keer. Kijk eerst wat erin staat en verwijder gericht.",
  },
  {
    id: "install-scripts-aan",
    test: (c) =>
      /ignore-scripts\s*[= ]\s*false|--ignore-scripts=false|npm\s+config\s+(set|delete)\s+ignore-scripts/i.test(c),
    reden: "Install-scripts van packages draaien code van vreemden op je laptop. Ze staan bewust uit (.npmrc). Heeft één package het echt nodig: besluit in besluiten.md, dan zelf npm rebuild <package>.",
  },
  {
    id: "gitleaks-uitzonderen",
    test: (c) => /gitleaks:allow/i.test(c),
    reden: "gitleaks:allow zet de geheimen-scan uit voor die regel. Een vals alarm los je samen met je begeleider op, niet met een uitzondering van de AI.",
  },
];

// Commando's die naar een beschermd pad schrijven, het verplaatsen of verwijderen.
const SCHRIJF =
  /(>>?|\b(rm|del|erase|rd|rmdir|mv|move|cp|copy|ren|rename|tee|touch|truncate|chmod|chown|ln|sed\s+-i|perl\s+-pi|set-content|add-content|out-file|new-item|remove-item|move-item|copy-item|rename-item|clear-content)\b|\bgit\s+(rm|mv|checkout\s+--|restore|update-index))/i;

function isBeschermd(pad) {
  const p = String(pad || "").trim().replace(/^["']|["']$/g, "");
  return p !== "" && BESCHERMD.some((r) => r.test(p));
}

function noemBeschermd(pad) {
  return `"${pad}" hoort bij de guardrails (regels, hooks, AI-instellingen, workflows). De AI mag het lezen, niet wijzigen. Wil je iets aan de guardrails veranderen, doe dat dan zelf, na overleg met je begeleider.`;
}

// Paden uit een Codex-patch (apply_patch): "*** Update File: pad", "*** Add File: pad", ...
function padenUitPatch(tekst) {
  const paden = [];
  for (const m of String(tekst).matchAll(/^\*\*\*\s+(Add|Update|Delete)\s+File:\s*(.+)$/gim)) paden.push(m[2].trim());
  for (const m of String(tekst).matchAll(/^\*\*\*\s+Move\s+to:\s*(.+)$/gim)) paden.push(m[1].trim());
  return paden;
}

// Controleer één shell-commando. Geeft null (mag) of een reden (geblokkeerd).
export function controleerCommando(commando) {
  const c = String(commando || "");
  if (!c.trim()) return null;
  for (const r of REGELS) if (r.test(c)) return `[guardrails:${r.id}] ${r.reden}`;
  if (SCHRIJF.test(c)) {
    const tokens = c.split(/[\s"'`;|&()<>]+/).filter(Boolean);
    const hit = tokens.find(isBeschermd);
    if (hit) return `[guardrails:beschermd] ${noemBeschermd(hit)}`;
  }
  return null;
}

// Controleer een bestandswijziging (pad + nieuwe inhoud).
export function controleerWijziging(pad, inhoud) {
  if (isBeschermd(pad)) return `[guardrails:beschermd] ${noemBeschermd(pad)}`;
  if (/gitleaks:allow/i.test(String(inhoud || ""))) {
    return `[guardrails:gitleaks-uitzonderen] ${REGELS.find((r) => r.id === "gitleaks-uitzonderen").reden}`;
  }
  return null;
}

// Controleer een leesactie van de AI (Claude: Read/Grep/Glob).
export function controleerLezen(pad) {
  const p = String(pad || "");
  if (GEHEIM_PAD.test(" " + p) || GEHEIM_MAP.test(" " + p)) {
    return "[guardrails:geheim-lezen] " + REGELS.find((r) => r.id === "geheim-lezen").reden;
  }
  return null;
}

// Beslis over één hook-aanroep (het JSON-object van Codex of Claude Code).
export function beslis(invoer) {
  const naam = String(invoer?.tool_name || "");
  const ti = invoer?.tool_input || {};
  const cmd = Array.isArray(ti.command) ? ti.command.join(" ") : ti.command;

  if (/^apply_patch$/i.test(naam) || (typeof cmd === "string" && /^\*\*\*\s+Begin Patch/m.test(cmd))) {
    for (const pad of padenUitPatch(cmd)) {
      const r = controleerWijziging(pad, "");
      if (r) return r;
    }
    return controleerWijziging("", cmd);
  }
  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/i.test(naam)) {
    const pad = ti.file_path || ti.notebook_path || ti.path;
    const inhoud = [ti.content, ti.new_string, ti.new_source, ...(ti.edits || []).map((e) => e.new_string)].join("\n");
    return controleerWijziging(pad, inhoud);
  }
  if (/^(Read|Grep|Glob)$/i.test(naam)) {
    return controleerLezen(ti.file_path || ti.path || ti.pattern || "");
  }
  if (typeof cmd === "string") return controleerCommando(cmd);
  return null;
}

// Als script: lees stdin, beslis, en blokkeer met exitcode 2.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let ruw = "";
  try {
    ruw = readFileSync(0, "utf8");
  } catch {
    process.exit(0);
  }
  let reden = null;
  try {
    reden = beslis(JSON.parse(ruw));
  } catch {
    // Onbekend formaat: controleer de ruwe tekst als commando, zodat niets ongezien doorglipt.
    reden = controleerCommando(ruw);
  }
  if (reden) {
    // Weigeren via JSON op stdout met exitcode 0. Dat werkt in elke shell: PowerShell
    // maakt van exitcode 2 een 1, en een 1 telt als "hook kapot" en laat alles door.
    const tekst = `GEBLOKKEERD DOOR DE GUARDRAILS\n${reden}`;
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: tekst },
      }) + "\n",
    );
    process.stderr.write(tekst + "\n");
  }
  process.exit(0);
}
