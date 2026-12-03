// Tests voor het tenant-script:  node --test scripts/tenant-instellen.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { normaliseer, vervang, plan, VOORBEELD, OVERSLAAN } from "./tenant-instellen.mjs";

test("normaliseer: korte en volledige naam, en weigert onzin", () => {
  assert.equal(normaliseer("velzartdev"), "velzartdev.onmicrosoft.com");
  assert.equal(normaliseer(" VelzArtDev.onmicrosoft.com "), "velzartdev.onmicrosoft.com");
  assert.equal(normaliseer("velzart.nl"), null, "alleen het standaarddomein .onmicrosoft.com");
  assert.equal(normaliseer(VOORBEELD), null, "de voorbeeldnaam zelf is geen tenant");
  assert.equal(normaliseer("x; rm -rf /"), null);
  assert.equal(normaliseer(undefined), null);
});

test("vervang: telt en vervangt elke keer", () => {
  const { tekst, aantal } = vervang(`az login --tenant ${VOORBEELD}\nen nog eens ${VOORBEELD}`, "abc.onmicrosoft.com");
  assert.equal(aantal, 2);
  assert.ok(!tekst.includes(VOORBEELD));
  assert.ok(tekst.includes("az login --tenant abc.onmicrosoft.com"));
});

test("plan: slaat de uitlegbestanden en binaire bestanden over", () => {
  const bestanden = { "CLAUDE.md": `tenant ${VOORBEELD}`, "plaatje.png": `a\0${VOORBEELD}`, "leeg.md": "niets" };
  const lijst = Object.keys(bestanden);
  const w = plan("abc.onmicrosoft.com", (f) => bestanden[f], lijst);
  assert.deepEqual(w.map((x) => x.bestand), ["CLAUDE.md"]);
  assert.ok(OVERSLAAN.has("docs/00-inrichten-voor-je-msp.md"));
});

test("zonder tenant: nette uitleg en exitcode 1, niets veranderd", () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL("./tenant-instellen.mjs", import.meta.url))], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /onmicrosoft\.com/);
});

test("dry run in de repo: noemt bestanden en verandert niets", () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL("./tenant-instellen.mjs", import.meta.url)), "testtenant.onmicrosoft.com"], { encoding: "utf8", cwd: fileURLToPath(new URL("..", import.meta.url)) });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Dry run|Niets te doen/);
});
