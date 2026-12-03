// Tests voor Cai, de reisbot:  node --test .github/reis/bot.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { leesHoofdstukken, veld, controles, geslaagd, leesKaarten, eindtoetsLink, merktekens, plan, GUARDRAILS } from "./bot.mjs";

const pad = (p) => fileURLToPath(new URL(p, import.meta.url));
const VOORTGANG = readFileSync(pad("../../voortgang.md"), "utf8");
const KAARTEN = leesKaarten(readFileSync(pad("./stappen.md"), "utf8"));
const vars = { login: "sam", repo: "msp/safecoding-sam", naam: "safecoding-sam", issues: "", eindtoets: "https://claude.ai/artifact/abc" };

const vink = (tekst, ...ids) => ids.reduce((t, id) => t.replace(`- [ ] ${id}. `, `- [x] ${id}. `), tekst);
const metProfiel = (t) => t.replace(/^- Naam \(hoe de AI je noemt\):.*$/m, "- Naam (hoe de AI je noemt): Sam").replace(/^- Route \(azure \/ dashboard\):.*$/m, "- Route (azure / dashboard): azure");
const metLes = (t) => t.replace("## Wat de AI over mij leert\n", "## Wat de AI over mij leert\n\n- Sam leert snel van voorbeelden.\n");
const repoMet = (voortgang, extra = []) => {
  const bestanden = [...GUARDRAILS, ".env.example", ".gitignore", "voortgang.md", ...extra];
  const teksten = { "voortgang.md": voortgang, ".gitignore": ".env\n.env.*\n!.env.example\n" };
  return { bestanden, lees: (p) => teksten[p] ?? null };
};

test("de lege voortgang.md uit de gids: route azure, niets afgevinkt", () => {
  const h = leesHoofdstukken(VOORTGANG);
  assert.deepEqual(h.map((x) => x.id), ["0", "1", "2", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"]);
  assert.ok(h.every((x) => !x.klaar));
  assert.equal(veld(VOORTGANG, "Naam"), "");
});

test("elke kaart bestaat, voor beide routes, plus intro, voet en einde", () => {
  const dashboard = readFileSync(pad("../../.claude/skills/reis/references/route-dashboard.md"), "utf8");
  const ids = [...leesHoofdstukken(VOORTGANG), ...leesHoofdstukken(`## Hoofdstukken\n${dashboard}`)].map((x) => x.id);
  for (const id of [...new Set(ids), "intro", "voet", "einde"]) assert.ok(KAARTEN[id], `kaart ${id} ontbreekt in stappen.md`);
});

test("eerste run: alleen de kaart van stap 0", () => {
  const a = plan({ voortgang: VOORTGANG, merken: new Map(), kaarten: KAARTEN, repo: repoMet(VOORTGANG), vars });
  assert.equal(a.length, 1);
  assert.match(a[0].body, /<!-- reis:kaart=0 -->/);
  assert.match(a[0].body, /git clone https:\/\/github\.com\/msp\/safecoding-sam\.git/);
  assert.match(a[0].body, /cd safecoding-sam/);
});

test("tweede run zonder wijziging: niets (geen dubbele kaarten)", () => {
  const merken = merktekens([{ id: 1, body: "<!-- reis:kaart=0 -->\n..." }]);
  assert.deepEqual(plan({ voortgang: VOORTGANG, merken, kaarten: KAARTEN, repo: repoMet(VOORTGANG), vars }), []);
});

test("hoofdstuk 0 afgevinkt zonder profiel: ❌ en niet verder", () => {
  const v = vink(VOORTGANG, "0");
  const a = plan({ voortgang: v, merken: merktekens([{ id: 1, body: "<!-- reis:kaart=0 -->" }]), kaarten: KAARTEN, repo: repoMet(v), vars });
  assert.equal(a.length, 1);
  assert.match(a[0].body, /reis:check=0/);
  assert.match(a[0].body, /❌/);
});

test("profiel aangevuld: dezelfde reactie wordt bijgewerkt naar ✅ en stap 1 verschijnt", () => {
  const v = metProfiel(vink(VOORTGANG, "0"));
  const merken = merktekens([{ id: 1, body: "<!-- reis:kaart=0 -->" }, { id: 2, body: "<!-- reis:check=0 -->" }]);
  const a = plan({ voortgang: v, merken, kaarten: KAARTEN, repo: repoMet(v), vars });
  assert.equal(a[0].doe, "bijwerken");
  assert.equal(a[0].id, 2);
  assert.match(a[0].body, /reis:klaar=0/);
  assert.match(a[1].body, /reis:kaart=1/);
});

test("een .env in Git houdt elke stap tegen", () => {
  const v = metProfiel(vink(VOORTGANG, "0"));
  const l = controles("0", repoMet(v, [".env"]));
  assert.equal(geslaagd(l), false);
  assert.equal(geslaagd(controles("0", repoMet(v, ["config/.env.production"]))), false);
  assert.equal(geslaagd(controles("0", repoMet(v, ["sleutels/server.pem"]))), false);
  assert.equal(geslaagd(controles("0", repoMet(v))), true, ".env.example is geen geheim");
});

test("een ontbrekende guardrail houdt de stap tegen", () => {
  const v = metProfiel(vink(VOORTGANG, "0"));
  const r = repoMet(v);
  r.bestanden = r.bestanden.filter((f) => f !== ".githooks/pre-push");
  assert.equal(geslaagd(controles("0", r)), false);
});

test("geen les opgeschreven is een waarschuwing, geen blokkade", () => {
  const v = metProfiel(vink(VOORTGANG, "0", "1"));
  const l = controles("1", repoMet(v));
  assert.ok(l.some((x) => !x.ok && !x.ernstig));
  assert.equal(geslaagd(l), true);
  assert.ok(controles("1", repoMet(metLes(v))).every((x) => x.ok));
});

test("A6 vraagt een Bicep-bestand", () => {
  const v = metProfiel(vink(VOORTGANG, "0", "1", "2", "A1", "A2", "A3", "A4", "A5", "A6"));
  assert.equal(geslaagd(controles("A6", repoMet(v))), false);
  assert.equal(geslaagd(controles("A6", repoMet(v, ["infra/main.bicep"]))), true);
});

test("hoofdstukken worden in volgorde gecontroleerd; een gat houdt de rest tegen", () => {
  const v = metProfiel(vink(VOORTGANG, "0", "A1"));
  const merken = merktekens([{ id: 1, body: "<!-- reis:kaart=0 -->" }]);
  const a = plan({ voortgang: v, merken, kaarten: KAARTEN, repo: repoMet(v), vars });
  assert.deepEqual(a.map((x) => x.body.match(/reis:(\w+=\w+)/)[1]), ["klaar=0", "kaart=1"]);
});

test("alles af: slotkaart met de eindtoets en het issue gaat dicht", () => {
  const ids = leesHoofdstukken(VOORTGANG).map((x) => x.id);
  const v = metLes(metProfiel(vink(VOORTGANG, ...ids)));
  const merken = merktekens(ids.map((id, n) => ({ id: n, body: `<!-- reis:klaar=${id} -->` })));
  const a = plan({ voortgang: v, merken, kaarten: KAARTEN, repo: repoMet(v), vars });
  assert.match(a[0].body, /reis:einde=reis/);
  assert.match(a[0].body, /https:\/\/claude\.ai\/artifact\/abc/);
  assert.equal(a[1].doe, "sluiten");
});

test("eindtoetslink uit CLAUDE.md: alleen een claude.ai-artifact", () => {
  assert.equal(eindtoetsLink("- **Eindtoets:** nog niet gepubliceerd."), "");
  assert.equal(eindtoetsLink("- **Eindtoets:** https://claude.ai/artifact/UAF_k-3 (gedeeld)"), "https://claude.ai/artifact/UAF_k-3");
  assert.equal(eindtoetsLink("- **Eindtoets:** https://evil.example/artifact/x"), "");
});

test("merktekens van anderen tellen niet: alleen van de bot (filter zit in hoofd), en de vorm klopt", () => {
  const m = merktekens([{ id: 7, body: "tekst <!-- reis:klaar=A1 --> meer" }]);
  assert.equal(m.get("klaar=A1"), 7);
});

test("wie is wie: LEERLING gaat voor wie pushte; onzin telt niet", async () => {
  const { wieIsWie, welkom } = await import("./bot.mjs");
  assert.deepEqual(wieIsWie({ LEERLING: "sam-jansen", GITHUB_ACTOR: "erik-b", BEGELEIDER: "erik-b" }), { leerling: "sam-jansen", begeleider: "erik-b" });
  assert.deepEqual(wieIsWie({ LEERLING: "", GITHUB_ACTOR: "sam" }), { leerling: "sam", begeleider: "" });
  assert.deepEqual(wieIsWie({ LEERLING: "x; echo", GITHUB_ACTOR: "sam", BEGELEIDER: "@@" }), { leerling: "sam", begeleider: "" });
  const w = welkom(KAARTEN, { ...vars, begeleider: "@erik-b" }, "https://github.com/x/y/issues/1#issuecomment-9");
  assert.match(w, /<!-- reis:welkom=sam -->/);
  assert.match(w, /Hoi @sam! @erik-b heeft de cursus SafeCoding voor je klaargezet/);
  assert.match(w, /issuecomment-9/);
});

test("de slotkaart noemt de begeleider en de eindtoets", () => {
  assert.match(KAARTEN.einde, /\{\{begeleider\}\}/);
  assert.match(KAARTEN.einde, /\{\{eindtoets\}\}/);
  assert.ok(KAARTEN.welkom);
});

test("eindtoetslink ook uit de skill reis", () => {
  assert.equal(eindtoetsLink("link naar de **eindtoets**: https://claude.ai/artifact/UAF1"), "https://claude.ai/artifact/UAF1");
});

test("de eerste mail (het issue) begint meteen met Start hier, in gewone taal", async () => {
  const { introTekst } = await import("./bot.mjs");
  const t = introTekst(KAARTEN, { ...vars, begeleider: "@erik-b", wie: "@erik-b heeft de cursus SafeCoding voor je klaargezet." });
  assert.match(t, /^# Welkom bij SafeCoding, @sam/);
  assert.match(t, /@erik-b heeft de cursus SafeCoding voor je klaargezet/);
  assert.match(t, /## Start hier/);
  assert.ok(t.includes("git clone https://github.com/msp/safecoding-sam.git; cd safecoding-sam; node scripts/starten.mjs"));
  assert.match(t, /<!-- reis:kaart=0 -->/);
  assert.doesNotMatch(t, /codespace|\{\{/i);
  // stap 0 staat in het issue zelf, dus niet nog eens als reactie
  const merken = merktekens([{ id: null, body: t }]);
  assert.deepEqual(plan({ voortgang: VOORTGANG, merken, kaarten: KAARTEN, repo: repoMet(VOORTGANG), vars }), []);
});

test("voor wie is het issue: de @naam in de kop", async () => {
  const { welkomVoor, introTekst } = await import("./bot.mjs");
  assert.equal(welkomVoor(introTekst(KAARTEN, { ...vars, login: "Sam-J" })), "sam-j");
  assert.equal(welkomVoor("geen kop"), "");
});
