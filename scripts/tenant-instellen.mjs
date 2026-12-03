#!/usr/bin/env node
// Zet de naam van jouw dev-tenant overal in de gids, zodat elk commando kant-en-klaar is.
//
//   node scripts/tenant-instellen.mjs velzartdev.onmicrosoft.com              (dry run: laat zien wat er verandert)
//   node scripts/tenant-instellen.mjs velzartdev.onmicrosoft.com --uitvoeren  (voert het echt uit)
//
// Draai het in de map van de repo. Het verandert alleen tekstbestanden die in Git staan, en
// alleen de voorbeeldnaam devtenant.onmicrosoft.com. Daarna: controleren met git diff en
// committen via een branch en pull request (zie docs/00-inrichten-voor-je-msp.md).

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const VOORBEELD = "devtenant.onmicrosoft.com";

// Deze bestanden leggen de voorbeeldnaam uit en blijven dus ongemoeid.
export const OVERSLAAN = new Set([
  "docs/00-inrichten-voor-je-msp.md",
  "scripts/tenant-instellen.mjs",
  "scripts/tenant-instellen.test.mjs",
]);

// "velzartdev" of "velzartdev.onmicrosoft.com" -> "velzartdev.onmicrosoft.com"; anders null.
export function normaliseer(invoer) {
  if (typeof invoer !== "string") return null;
  let t = invoer.trim().toLowerCase();
  if (!t.includes(".")) t = `${t}.onmicrosoft.com`;
  if (!/^[a-z0-9][a-z0-9-]{1,62}\.onmicrosoft\.com$/.test(t)) return null;
  if (t === VOORBEELD) return null;
  return t;
}

export function vervang(tekst, tenant) {
  const stukken = tekst.split(VOORBEELD);
  return { tekst: stukken.join(tenant), aantal: stukken.length - 1 };
}

function bestandenInGit() {
  const uit = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" });
  return uit.split("\0").filter((f) => f && !OVERSLAAN.has(f));
}

export function plan(tenant, lees = (f) => readFileSync(f, "utf8"), bestanden = bestandenInGit()) {
  const wijzigingen = [];
  for (const f of bestanden) {
    let inhoud;
    try {
      inhoud = lees(f);
    } catch {
      continue;
    }
    if (inhoud.includes("\0")) continue; // binair bestand
    const { tekst, aantal } = vervang(inhoud, tenant);
    if (aantal > 0) wijzigingen.push({ bestand: f, aantal, tekst });
  }
  return wijzigingen;
}

function hoofd(argv) {
  const uitvoeren = argv.includes("--uitvoeren");
  const invoer = argv.find((a) => !a.startsWith("--"));
  const tenant = normaliseer(invoer);
  if (!tenant) {
    console.error("Geef de naam van je dev-tenant, bijvoorbeeld:");
    console.error("  node scripts/tenant-instellen.mjs velzartdev.onmicrosoft.com");
    console.error("Het moet het standaarddomein zijn dat eindigt op .onmicrosoft.com (zie Entra ID → Overzicht).");
    return 1;
  }
  let wijzigingen;
  try {
    wijzigingen = plan(tenant);
  } catch {
    console.error("Dit lukt alleen in de map van de repo (waar Git werkt). Ga eerst met cd naar die map.");
    return 1;
  }
  if (wijzigingen.length === 0) {
    console.log(`Niets te doen: ${VOORBEELD} komt nergens meer voor. Is de tenant al ingevuld?`);
    return 0;
  }
  const totaal = wijzigingen.reduce((n, w) => n + w.aantal, 0);
  console.log(`${VOORBEELD} → ${tenant}`);
  for (const w of wijzigingen) console.log(`  ${w.bestand} (${w.aantal}×)`);
  if (!uitvoeren) {
    console.log(`\nDry run: ${totaal} vervangingen in ${wijzigingen.length} bestanden, er is niets veranderd.`);
    console.log("Klopt dit? Draai dan hetzelfde commando met --uitvoeren erachter.");
    return 0;
  }
  for (const w of wijzigingen) writeFileSync(w.bestand, w.tekst);
  console.log(`\nKlaar: ${totaal} vervangingen in ${wijzigingen.length} bestanden.`);
  console.log("Bekijk het met: git diff");
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = hoofd(process.argv.slice(2));
}
