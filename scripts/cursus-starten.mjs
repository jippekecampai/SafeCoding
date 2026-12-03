#!/usr/bin/env node
// Voor de begeleider: zet de SafeCoding-reis klaar voor een collega. Draai het in de map van
// jullie gids (de template), met de GitHub CLI ingelogd (gh auth login).
//
//   node scripts/cursus-starten.mjs sam-jansen                 (dry run: laat zien wat er gebeurt)
//   node scripts/cursus-starten.mjs sam-jansen --uitvoeren     (doet het echt)
//
// Opties: --owner <organisatie> (standaard: de eigenaar van jullie gids)
//         --begeleider <naam>   (standaard: wie de GitHub CLI gebruikt. Met deze optie krijgt
//                                de begeleider ook toegang en dus de mails: nodig als de
//                                eigenaar een gedeeld account is, zoals Github-campai)
//         --naam <repo>         (standaard: safecoding-<gebruikersnaam>)
//
// Wat er gebeurt:
//  1. Een private kopie van de gids voor de collega (Use this template).
//  2. Twee instellingen in die kopie: LEERLING (de collega) en BEGELEIDER (jij). Cai zet het
//     issue dan op naam van de collega, en vermeldt jou aan het eind.
//  3. De collega krijgt toegang (schrijven). Hoort hij niet bij de organisatie, dan krijgt hij
//     een uitnodigingsmail van GitHub.
//  4. Cai start. De collega krijgt een mail met het issue "Jouw SafeCoding-reis" en stap 0.

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const gebruiker = (x) => (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(String(x || "")) ? String(x) : "");
const repoNaamOk = (x) => /^[A-Za-z0-9._-]{1,100}$/.test(String(x || "")) && !/^\.+$/.test(x);

export function leesArgumenten(argv) {
  const uit = { leerling: "", owner: "", naam: "", begeleider: "", uitvoeren: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--uitvoeren") uit.uitvoeren = true;
    else if (a === "--owner") uit.owner = argv[++i] || "";
    else if (a === "--naam") uit.naam = argv[++i] || "";
    else if (a === "--begeleider") uit.begeleider = (argv[++i] || "").replace(/^@/, "");
    else if (!a.startsWith("--") && !uit.leerling) uit.leerling = a.replace(/^@/, "");
  }
  return uit;
}

// De gh-commando's, in volgorde. Geen shell: elke waarde is een los argument.
export function plan({ leerling, owner, naam, template, begeleider, begeleiderToegang = false }) {
  if (!gebruiker(leerling)) throw new Error("Geef de GitHub-gebruikersnaam van je collega, bijvoorbeeld: sam-jansen");
  if (!gebruiker(owner)) throw new Error("Onbekende owner. Geef --owner <organisatie>.");
  if (!repoNaamOk(naam)) throw new Error("Ongeldige repo-naam. Geef --naam <naam>.");
  if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(template)) throw new Error("Kan jullie gids niet vinden. Draai dit in de map van de gids.");
  const repo = `${owner}/${naam}`;
  // Is de leerling zelf de eigenaar, dan heeft hij al toegang (en kan GitHub hem niet uitnodigen).
  const zelf = owner.toLowerCase() === leerling.toLowerCase();
  return [
    { wat: `Private kopie ${repo} maken van ${template}`, gh: ["repo", "create", repo, "--private", "--template", template, "--description", `SafeCoding-reis van ${leerling}`] },
    { wat: `LEERLING = ${leerling}`, gh: ["variable", "set", "LEERLING", "--body", leerling, "--repo", repo] },
    ...(gebruiker(begeleider) ? [{ wat: `BEGELEIDER = ${begeleider}`, gh: ["variable", "set", "BEGELEIDER", "--body", begeleider, "--repo", repo] }] : []),
    ...(zelf ? [] : [{ wat: `${leerling} toegang geven (schrijven)`, gh: ["api", "--method", "PUT", `repos/${repo}/collaborators/${leerling}`, "-f", "permission=push"] }]),
    // Is de begeleider niet de eigenaar (bijvoorbeeld een gedeeld account als eigenaar), dan
    // krijgt hij ook toegang: anders ziet hij het issue niet en krijgt hij geen mails.
    ...(begeleiderToegang && gebruiker(begeleider) && begeleider.toLowerCase() !== owner.toLowerCase() && begeleider.toLowerCase() !== leerling.toLowerCase()
      ? [{ wat: `${begeleider} (begeleider) toegang geven (schrijven)`, gh: ["api", "--method", "PUT", `repos/${repo}/collaborators/${begeleider}`, "-f", "permission=push"] }]
      : []),
    { wat: "Cai starten (het issue met stap 0)", gh: ["workflow", "run", "reis.yml", "--repo", repo], wachtOpWorkflow: true },
  ];
}

const gh = (args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

function hoofd(argv) {
  const arg = leesArgumenten(argv);
  let template, begeleider;
  try {
    template = gh(["repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"]);
    begeleider = gh(["api", "user", "--jq", ".login"]);
  } catch {
    console.error("De GitHub CLI werkt hier niet. Log in met: gh auth login, en draai dit in de map van jullie gids.");
    return 1;
  }
  let stappen;
  try {
    stappen = plan({ leerling: arg.leerling, owner: arg.owner || template.split("/")[0], naam: arg.naam || `safecoding-${arg.leerling.toLowerCase()}`, template, begeleider: arg.begeleider || begeleider, begeleiderToegang: !!arg.begeleider });
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  console.log(`SafeCoding-reis klaarzetten voor @${arg.leerling}${arg.uitvoeren ? "" : " (dry run: er verandert niets)"}\n`);
  stappen.forEach((s, n) => console.log(`${n + 1}. ${s.wat}\n   gh ${s.gh.join(" ")}`));
  if (!arg.uitvoeren) {
    console.log("\nKlopt dit? Draai hetzelfde commando met --uitvoeren erachter.");
    return 0;
  }
  console.log("");
  for (const [n, s] of stappen.entries()) {
    for (let poging = 1; ; poging++) {
      try {
        gh(s.gh);
        console.log(`ok ${n + 1}. ${s.wat}`);
        break;
      } catch (e) {
        // Een nieuwe kopie heeft even nodig voordat de workflow te starten is.
        if (s.wachtOpWorkflow && poging < 10) {
          execFileSync(process.execPath, ["-e", "setTimeout(()=>{},3000)"]);
          continue;
        }
        console.error(`Stap ${n + 1} lukte niet (${s.wat}). ${String(e.stderr || e.message).split("\n")[0]}`);
        return 1;
      }
    }
  }
  const repo = stappen[0].gh[2];
  console.log(`\nKlaar. Over een minuut staat het issue "Jouw SafeCoding-reis" in https://github.com/${repo}/issues`);
  console.log(`@${arg.leerling} krijgt daarvan een mail. Hoort hij niet bij de organisatie, dan eerst een uitnodiging;`);
  console.log("zodra hij die accepteert, ziet hij het issue. Wil je dat hij dan meteen een mail krijgt, start Cai opnieuw:");
  console.log(`  gh workflow run reis.yml --repo ${repo}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = hoofd(process.argv.slice(2));
