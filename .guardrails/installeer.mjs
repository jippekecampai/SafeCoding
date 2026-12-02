#!/usr/bin/env node
// Zet de belangrijkste guardrail-regels ook in je eigen Claude-instellingen (~/.claude/settings.json),
// zodat ze in elk project gelden, ook buiten deze gids. Eenmalig per laptop.
// Het voegt alleen toe: je eigen keuzes blijven staan, en er komt eerst een back-up.
//   node .guardrails/installeer.mjs              laat zien wat er zou veranderen (dry run)
//   node .guardrails/installeer.mjs --uitvoeren  echt doen
// Via scripts/guardrails-installeren.ps1 of .sh gaat het precies zo.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DENY = [
  "Read(~/.claude/.credentials.json)",
  "Read(~/.azure/**)",
  "Read(~/.ssh/**)",
  "Read(~/.config/gh/**)",
  "Read(**/.env)",
  "Read(**/*.pem)",
  "Read(**/*.key)",
  "Read(**/*.pfx)",
];

// Geeft de nieuwe instellingen en een lijst van wat er verandert. Puur: schrijft niets.
export function voegToe(huidig) {
  const s = structuredClone(huidig ?? {});
  const wijzigingen = [];
  const waarschuwingen = [];
  s.permissions ??= {};
  if (s.permissions.disableBypassPermissionsMode !== "disable") {
    s.permissions.disableBypassPermissionsMode = "disable";
    wijzigingen.push('permissions.disableBypassPermissionsMode = "disable" (de bypass-modus kan niet meer aan)');
  }
  s.permissions.deny ??= [];
  for (const regel of DENY) {
    if (!s.permissions.deny.includes(regel)) {
      s.permissions.deny.push(regel);
      wijzigingen.push(`deny: ${regel}`);
    }
  }
  if (s.permissions.defaultMode === "bypassPermissions") waarschuwingen.push('permissions.defaultMode staat op "bypassPermissions". Haal dat zelf weg (overleg met je begeleider).');
  if (s.skipDangerousModePermissionPrompt === true) waarschuwingen.push("skipDangerousModePermissionPrompt staat aan. Haal dat zelf weg.");
  if (s.disableAllHooks === true) waarschuwingen.push("disableAllHooks staat aan: dan werken de guardrails nergens. Haal dat zelf weg.");
  return { instellingen: s, wijzigingen, waarschuwingen };
}

function main() {
  const uitvoeren = process.argv.includes("--uitvoeren");
  const map = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
  const pad = join(map, "settings.json");
  let huidig = {};
  if (existsSync(pad)) {
    try {
      huidig = JSON.parse(readFileSync(pad, "utf8"));
    } catch {
      console.error(`${pad} is geen geldige JSON. Herstel dat eerst: een kapot bestand zet alle regels erin uit.`);
      process.exit(1);
    }
  }
  const { instellingen, wijzigingen, waarschuwingen } = voegToe(huidig);
  console.log(`Claude-instellingen: ${pad}`);
  for (const w of waarschuwingen) console.log(`! ${w}`);
  if (!wijzigingen.length) {
    console.log("Alles staat er al. Niets te doen.");
    return;
  }
  console.log(uitvoeren ? "Toevoegen:" : "Zou toevoegen (dry run, voeg --uitvoeren toe om het echt te doen):");
  for (const w of wijzigingen) console.log(`  + ${w}`);
  if (!uitvoeren) return;
  mkdirSync(map, { recursive: true });
  if (existsSync(pad)) {
    const backup = `${pad}.backup-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    copyFileSync(pad, backup);
    console.log(`Back-up: ${backup}`);
  }
  writeFileSync(pad, JSON.stringify(instellingen, null, 2) + "\n");
  console.log("Klaar. Start Claude opnieuw (VS Code: venster herladen; Desktop: app herstarten) zodat het geldt.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
