#!/usr/bin/env node
// Controleert of de guardrails aanstaan. De AI draait dit aan het begin van elke sessie
// (skill eerste-keer); jij kunt het ook zelf draaien:  node .guardrails/controleer.mjs
// Staat er een ✗, dan eerst dat oplossen, daarna pas bouwen.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const root = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  } catch {
    return process.cwd();
  }
})();
const git = (...a) => {
  try {
    return execFileSync("git", ["-C", root, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};
const heeft = (p) => existsSync(join(root, p));
// In de gids-repo SafeCoding bouw je niet (hoofdstuk 0-2); hooks en gitleaks komen in hoofdstuk 2.
const gids = heeft("starter") && heeft("scripts/nieuw-project.ps1");
const uitkomst = [];
const check = (ok, wat, oplossing, ernstig = true) => uitkomst.push({ ok, wat, oplossing, ernstig });

// Git en de hooks
const isRepo = git("rev-parse", "--is-inside-work-tree") === "true";
check(isRepo, "Dit is een git-repo", "git init -b main");
if (isRepo) {
  check(git("config", "core.hooksPath") === ".githooks", "Git-hooks staan aan (core.hooksPath = .githooks)", "git config core.hooksPath .githooks", !gids);
  check(!git("ls-files", "--", ".env", "*.pem", "*.key"), "Geen .env of sleutelbestand in Git", "git rm --cached <bestand> en vervang het geheim (roteren)");
}
check(heeft(".githooks/pre-commit") && heeft(".githooks/pre-push"), "Hooks pre-commit en pre-push aanwezig", "scripts/nieuw-project opnieuw draaien met -Bijwerken");
for (const h of [".githooks/pre-commit", ".githooks/pre-push"]) {
  if (heeft(h)) check(!readFileSync(join(root, h), "utf8").includes("\r\n"), `${h} heeft Unix-regeleinden`, "Zorg dat .gitattributes er staat en kopieer de hooks opnieuw");
}

// gitleaks
let gitleaks = null;
try {
  gitleaks = execFileSync("gitleaks", ["version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch {}
check(!!gitleaks, `gitleaks geïnstalleerd${gitleaks ? ` (${gitleaks})` : ""}`, "Windows: winget install Gitleaks.Gitleaks   macOS: brew install gitleaks (hoofdstuk 2)", !gids);

// De AI-instellingen
check(heeft(".guardrails/guard.mjs"), "De guard hook .guardrails/guard.mjs is aanwezig", "scripts/nieuw-project opnieuw draaien met -Bijwerken");
check(heeft(".claude/skills/eerste-keer/SKILL.md"), "De skills staan waar Claude ze vindt (.claude/skills/)", "scripts/nieuw-project opnieuw draaien met -Bijwerken");

// Instellingen die de guardrails kunnen uitzetten: je eigen (~/.claude/settings.json) en de lokale
// projectinstellingen (.claude/settings.local.json, die niet in git staan).
// Een instellingenbestand met een fout erin telt helemaal niet mee: dan staat ook de guardrails uit.
const leesJson = (p) => {
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  } catch {
    return null;
  }
};
const claudeHome = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
for (const [wat, pad] of [
  ["je eigen Claude-instellingen (~/.claude/settings.json)", join(claudeHome, "settings.json")],
  ["de lokale projectinstellingen (.claude/settings.local.json)", join(root, ".claude/settings.local.json")],
]) {
  const s = leesJson(pad);
  check(s !== null, `Geldige JSON in ${wat}`, `Herstel ${pad}: een kapot bestand zet alle regels erin uit, en Claude vraagt dan of hij zonder verder moet (zeg nee)`);
  const gat = s?.permissions?.defaultMode === "bypassPermissions" || s?.skipDangerousModePermissionPrompt === true || s?.disableAllHooks === true;
  check(!gat, `Geen bypass-modus en geen hooks uit in ${wat}`, `Haal "bypassPermissions", "skipDangerousModePermissionPrompt" of "disableAllHooks" weg uit ${pad} (overleg met je begeleider)`);
}
check(
  leesJson(join(claudeHome, "settings.json"))?.permissions?.disableBypassPermissionsMode === "disable",
  "Bypass-modus ook uit in je eigen instellingen (geldt in elk project)",
  "scripts/guardrails-installeren draaien",
  false,
);
if (heeft(".claude/settings.json")) {
  let s = {};
  try {
    s = JSON.parse(readFileSync(join(root, ".claude/settings.json"), "utf8"));
  } catch {}
  check(s?.permissions?.disableBypassPermissionsMode === "disable" && JSON.stringify(s.hooks || {}).includes("guard.mjs"), "Claude-guardrails in het project (.claude/settings.json)", "scripts/nieuw-project opnieuw draaien met -Bijwerken");
} else {
  check(false, "Claude-guardrails in het project (.claude/settings.json)", "scripts/nieuw-project opnieuw draaien met -Bijwerken");
}

// Packages
if (heeft("package.json")) {
  const npmrc = heeft(".npmrc") ? readFileSync(join(root, ".npmrc"), "utf8") : "";
  check(/^\s*ignore-scripts\s*=\s*true/m.test(npmrc), "npm install-scripts staan uit (.npmrc)", "Zet .npmrc uit de starter terug");
}

// Uitkomst
let fout = false;
for (const u of uitkomst) {
  const teken = u.ok ? "✓" : u.ernstig ? "✗" : "!";
  console.log(`${teken} ${u.wat}${u.ok ? "" : `\n    oplossen: ${u.oplossing}`}`);
  if (!u.ok && u.ernstig) fout = true;
}
if (gids) console.log("\n(Dit is de gids-repo SafeCoding: hier bouw je niet. ! = komt in hoofdstuk 2 in je eigen repo.)");
console.log(fout ? "\nDe guardrails zijn NIET compleet. Eerst oplossen, dan bouwen." : "\nDe guardrails staan. Veilig bouwen maar.");
process.exit(fout ? 1 : 0);
