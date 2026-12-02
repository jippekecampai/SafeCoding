#!/usr/bin/env node
// Kijkt welk gereedschap er op deze laptop staat en welke AI nu meewerkt.
// De AI draait dit in hoofdstuk 0 (kennismaking) en zet de uitkomst onder "Mijn gereedschap"
// in voortgang.md. Je kunt het ook zelf draaien:  node .guardrails/gereedschap.mjs
// Het leest alleen: het installeert en verandert niets, en het toont geen geheimen.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const windows = process.platform === "win32";

// Elk stuk gereedschap: hoe je de versie opvraagt, vanaf welk hoofdstuk je het nodig hebt,
// en hoe je het installeert. Alleen vaste commando's, geen invoer van buiten.
export const GEREEDSCHAP = [
  { id: "vscode", naam: "VS Code", probeer: [["code", "--version"]], nodig: "aanrader", winget: "Microsoft.VisualStudioCode", brew: "--cask visual-studio-code" },
  { id: "git", naam: "Git", probeer: [["git", "--version"]], nodig: 2, winget: "Git.Git", brew: "git" },
  { id: "gitleaks", naam: "gitleaks", probeer: [["gitleaks", "version"]], nodig: 2, winget: "Gitleaks.Gitleaks", brew: "gitleaks" },
  { id: "node", naam: "Node.js", probeer: [["node", "--version"]], nodig: 0, winget: "OpenJS.NodeJS.LTS", brew: "node" }, // de guardrails draaien op Node
  { id: "python", naam: "Python", probeer: [["python", "--version"], ["python3", "--version"], ["py", "--version"]], patroon: /Python \d/, nodig: "handig", winget: "Python.Python.3.12", brew: "python@3.12", of: "node" },
  { id: "az", naam: "Azure CLI", probeer: [["az", "--version"]], patroon: /azure-cli/, nodig: "A1", winget: "Microsoft.AzureCLI", brew: "azure-cli" },
  { id: "gh", naam: "GitHub CLI", probeer: [["gh", "--version"]], nodig: "handig", winget: "GitHub.cli", brew: "gh" },
  { id: "codex", naam: "Codex CLI", probeer: [["codex", "--version"]], nodig: "ai", winget: null, brew: null },
  { id: "claude", naam: "Claude Code", probeer: [["claude", "--version"]], nodig: "ai", winget: null, brew: null },
];

function versie(item) {
  for (const [cmd, ...args] of item.probeer) {
    // Via de shell, omdat veel tools op Windows .cmd-bestanden zijn (code, az, npm-shims).
    // De opdracht bestaat alleen uit de vaste tekst hierboven.
    const r = spawnSync([cmd, ...args].join(" "), { encoding: "utf8", shell: true, timeout: 20000, stdio: ["ignore", "pipe", "pipe"] });
    const uit = `${r.stdout || ""}${r.stderr || ""}`.trim();
    if (r.status === 0 && uit && (!item.patroon || item.patroon.test(uit))) {
      const regel = item.patroon ? uit.split(/\r?\n/).find((l) => item.patroon.test(l)) : uit.split(/\r?\n/)[0];
      return regel.replace(/\s+/g, " ").replace(/ \*$/, "").trim().slice(0, 60);
    }
  }
  return null;
}

// Extensies en apps die geen commando in het PATH hebben.
function extensies() {
  const map = join(homedir(), ".vscode", "extensions");
  let namen = [];
  try {
    namen = readdirSync(map);
  } catch {}
  return {
    codexExtensie: namen.some((n) => /^openai\.chatgpt-/i.test(n)),
    claudeExtensie: namen.some((n) => /^anthropic\.claude-code-/i.test(n)),
    codexGebruikt: existsSync(process.env.CODEX_HOME || join(homedir(), ".codex")),
    claudeGebruikt: existsSync(join(homedir(), ".claude")),
    copilotExtensie: namen.some((n) => /^github\.copilot(-chat)?-/i.test(n)),
    // Alleen kijken of de map bestaat; er wordt niets uit gelezen.
    cursor:
      existsSync(join(homedir(), ".cursor")) ||
      (Boolean(process.env.LOCALAPPDATA) && existsSync(join(process.env.LOCALAPPDATA, "Programs", "cursor"))),
  };
}

// Andere AI-tools naast Claude: die vallen buiten de guardrails. Pure functie, te testen.
export function andereAi(gevonden, ext) {
  const lijst = [];
  if (gevonden.codex || ext.codexExtensie || ext.codexGebruikt) lijst.push("Codex/ChatGPT");
  if (ext.copilotExtensie) lijst.push("GitHub Copilot (VS Code)");
  if (ext.cursor) lijst.push("Cursor");
  return lijst;
}

// Welke AI draait dit script nu? Alleen te zien aan omgevingsvariabelen; anders vraagt de AI het.
export function welkeAi(env = process.env) {
  if (env.CLAUDECODE === "1" || env.CLAUDE_CODE_ENTRYPOINT) return "Claude Code";
  if (Object.keys(env).some((k) => k.startsWith("CODEX_") && k !== "CODEX_HOME")) return "Codex";
  return null;
}

// Wat moet er nog gebeuren? Pure functie, zodat hij te testen is.
export function advies(gevonden, ext, os = process.platform) {
  const regels = [];
  const installeer = (g) =>
    os === "win32" ? (g.winget ? `winget install ${g.winget}` : null) : g.brew ? `brew install ${g.brew}` : null;
  for (const g of GEREEDSCHAP) {
    if (gevonden[g.id] || g.nodig === "ai") continue;
    if (g.of && gevonden[g.of]) continue; // Node óf Python is genoeg
    const wanneer = g.nodig === 0 ? "nodig voor de guardrails, nu meteen" : g.nodig === "A1" ? "nodig vanaf A1 (route azure) of hoofdstuk 7 (route dashboard)" : typeof g.nodig === "number" ? `nodig vanaf hoofdstuk ${g.nodig}` : g.nodig === "aanrader" ? "aanrader" : "handig, niet verplicht";
    regels.push(`${g.naam} (${wanneer}): ${installeer(g) ?? "zie docs/01-start-hier.md"}`);
  }
  const heeftClaude = gevonden.claude || ext.claudeExtensie;
  if (!heeftClaude) {
    regels.push(
      "Geen Claude Code gevonden: installeer de Claude Code-extensie in VS Code, of open deze map in het Code-tabblad van Claude Desktop. Werk niet in de gewone chat: daar zijn geen guardrails.",
    );
  }
  if (gevonden.codex || ext.codexExtensie) {
    regels.push("Codex gevonden: deze gids werkt met Claude. Voor Codex zijn er hier geen guardrails; gebruik Codex niet in deze repo.");
  }
  return regels;
}

export function inventaris() {
  const gevonden = {};
  for (const g of GEREEDSCHAP) gevonden[g.id] = versie(g);
  return { gevonden, ext: extensies(), ai: welkeAi() };
}

function toon({ gevonden, ext, ai }) {
  console.log("Gereedschap op deze laptop:");
  for (const g of GEREEDSCHAP) console.log(`  ${gevonden[g.id] ? "✓" : "·"} ${g.naam}${gevonden[g.id] ? `: ${gevonden[g.id]}` : ": niet gevonden"}`);
  console.log(`  ${ext.claudeExtensie ? "✓" : "·"} Claude Code-extensie in VS Code`);
  if (ext.codexExtensie) console.log("  ! Codex-extensie in VS Code (niet gebruiken in deze gids)");
  if (!gevonden.codex && ext.codexGebruikt) console.log("  · Codex is eerder gebruikt op deze laptop (~/.codex), bijvoorbeeld via de app");
  const anders = andereAi(gevonden, ext);
  console.log(`\nAndere AI-tools op deze laptop (buiten de guardrails): ${anders.length ? anders.join(", ") : "geen gevonden"}`);
  console.log(`\nDe AI die nu meewerkt: ${ai ?? "niet te zien; de AI vraagt het je"}`);
  console.log(`Systeem: ${windows ? "Windows" : process.platform === "darwin" ? "macOS" : "Linux"}`);
  const a = advies(gevonden, ext);
  console.log(a.length ? "\nNog te doen (installeer het zelf, niet de AI):" : "\nAlles wat de reis nodig heeft is er.");
  for (const r of a) console.log(`  - ${r}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  toon(inventaris());
}
