// Tests voor het bijwerken van cursussen:  node --test scripts/cursus-bijwerken.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { isGids, verschil } from "./cursus-bijwerken.mjs";

test("wat van de gids is en wat van de collega", () => {
  for (const p of ["CLAUDE.md", ".claude/skills/reis/SKILL.md", ".guardrails/guard.mjs", ".githooks/pre-push", ".github/reis/bot.mjs", ".github/workflows/reis.yml", "docs/01-start-hier.md", "scripts/starten.mjs"]) assert.ok(isGids(p), p);
  for (const p of ["voortgang.md", "besluiten.md", "main.bicep", "scripts/mijn-script.ps1", ".github/workflows/mijn-eigen.yml", ".github/dependabot.yml", ".env.example", "package.json", "src/app.js"]) assert.ok(!isGids(p), p);
});

test("verschil: gewijzigd, nieuw en weg; het werk van de collega blijft", () => {
  const gids = { "CLAUDE.md": "b", ".claude/skills/reis/SKILL.md": "s2", ".github/reis/stappen.md": "n", "voortgang.md": "leeg" };
  const kopie = { "CLAUDE.md": "a", ".claude/skills/reis/SKILL.md": "s2", ".claude/skills/oud/SKILL.md": "o", "voortgang.md": "mijn", "main.bicep": "x" };
  const v = verschil(gids, kopie);
  assert.deepEqual(v.gewijzigd, ["CLAUDE.md"]);
  assert.deepEqual(v.nieuw, [".github/reis/stappen.md"]);
  assert.deepEqual(v.weg, [".claude/skills/oud/SKILL.md"]);
  assert.equal(v.totaal, 3);
});

test("al bij: niets te doen", () => {
  assert.equal(verschil({ "CLAUDE.md": "a" }, { "CLAUDE.md": "a", "voortgang.md": "x" }).totaal, 0);
});
