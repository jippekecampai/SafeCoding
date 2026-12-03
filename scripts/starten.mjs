#!/usr/bin/env node
// Zet je kopie van de gids klaar op je laptop. Draai het één keer, direct na git clone:
//
//   node scripts/starten.mjs
//
// Het zegt bij elke stap wat het doet. Het verandert alleen dingen in deze map en in je
// eigen Claude-instellingen (via .guardrails/installeer.mjs), en het installeert niets.

import { execFileSync, spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const BRANCH = "mijn-reis";

const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const stap = (n, tekst) => console.log(`\n[${n}/5] ${tekst}`);
const ok = (tekst) => console.log(`      ok: ${tekst}`);

// Welke branch-actie nodig is: "blijf" (al op een eigen branch), "wissel" (bestaat al) of "maak".
export function branchActie(huidig, bestaand) {
  if (huidig && huidig !== "main" && huidig !== "master") return "blijf";
  return bestaand.includes(BRANCH) ? "wissel" : "maak";
}

function hoofd() {
  console.log("SafeCoding klaarzetten in", ROOT);
  try {
    git("rev-parse", "--is-inside-work-tree");
  } catch {
    console.error("Dit is geen git-repo. Clone eerst je kopie van de gids en draai het daarin.");
    return 1;
  }

  stap(1, "Git-hooks aanzetten (geen geheim in een commit, niet rechtstreeks naar main)");
  git("config", "core.hooksPath", ".githooks");
  ok("core.hooksPath = .githooks");

  stap(2, "De guardrails ook in je eigen Claude-instellingen zetten");
  const inst = spawnSync(process.execPath, [join(ROOT, ".guardrails/installeer.mjs"), "--uitvoeren"], { cwd: ROOT, stdio: "inherit" });
  if (inst.status !== 0) {
    console.error("Dat lukte niet. Lees de melding hierboven, of vraag het straks aan Claude.");
    return 1;
  }

  stap(3, `Een eigen branch om op te werken (${BRANCH})`);
  const huidig = git("branch", "--show-current");
  const bestaand = git("branch", "--format=%(refname:short)").split("\n");
  const actie = branchActie(huidig, bestaand);
  if (actie === "blijf") ok(`je zit al op ${huidig}`);
  else {
    git("switch", ...(actie === "maak" ? ["-c", BRANCH] : [BRANCH]));
    ok(`je zit nu op ${BRANCH}`);
  }

  stap(4, "Controleren of alles staat");
  const ctrl = spawnSync(process.execPath, [join(ROOT, ".guardrails/controleer.mjs")], { cwd: ROOT, stdio: "inherit" });

  stap(5, "Klaar");
  console.log(`      Open deze map in Claude Desktop (tabblad Code, lokale sessie) of in Claude Code:
        ${ROOT}
      en zeg: hallo`);
  if (ctrl.status !== 0) console.log("      Er staat nog een ✗ hierboven; Claude helpt je dat als eerste oplossen.");
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = hoofd();
