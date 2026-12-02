// Tests voor de gereedschapscheck:  node --test .guardrails/gereedschap.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { advies, andereAi, welkeAi } from "./gereedschap.mjs";

const geenExt = { codexExtensie: false, claudeExtensie: false, copilotExtensie: false, codexGebruikt: false, claudeGebruikt: false, cursor: false };

test("andere AI: Codex, Copilot en Cursor worden gezien, Claude niet", () => {
  assert.deepEqual(andereAi({}, geenExt), []);
  assert.deepEqual(andereAi({ claude: "2.1" }, { ...geenExt, claudeExtensie: true }), []);
  assert.deepEqual(
    andereAi({}, { ...geenExt, codexGebruikt: true, copilotExtensie: true, cursor: true }),
    ["Codex/ChatGPT", "GitHub Copilot (VS Code)", "Cursor"],
  );
});

test("welke AI: Claude Code, Codex of onbekend", () => {
  assert.equal(welkeAi({ CLAUDECODE: "1" }), "Claude Code");
  assert.equal(welkeAi({ CODEX_SANDBOX: "seatbelt" }), "Codex");
  assert.equal(welkeAi({ CODEX_HOME: "/x" }), null, "CODEX_HOME zegt alleen waar de map staat");
  assert.equal(welkeAi({}), null);
});

test("advies: ontbrekende tools met installatiecommando", () => {
  const a = advies({ git: "git 2", node: "v24" }, { ...geenExt, claudeExtensie: true }, "win32");
  assert.ok(a.some((r) => r.includes("gitleaks") && r.includes("winget install Gitleaks.Gitleaks")));
  assert.ok(a.some((r) => r.includes("Azure CLI") && r.includes("A1 (route azure)")));
  assert.ok(!a.some((r) => r.startsWith("Python")), "Node is er, dus Python hoeft niet");
  assert.ok(!a.some((r) => r.includes("Geen Claude Code")), "de Claude-extensie telt als AI");
});

test("advies: zonder Claude wijst hij Claude Code of het Code-tabblad van Claude Desktop aan", () => {
  const a = advies({}, geenExt, "darwin");
  assert.ok(a.some((r) => r.includes("Geen Claude Code") && r.includes("Code-tabblad van Claude Desktop") && r.includes("geen guardrails")));
  assert.ok(a.some((r) => r.includes("brew install gitleaks")));
  assert.ok(a.some((r) => r.startsWith("Node.js (nodig voor de guardrails, nu meteen): brew install node")), "zonder Node werken de guardrails niet");
});

test("advies: Codex gevonden geeft een waarschuwing, ook naast Claude", () => {
  const a = advies({ claude: "2.1" }, { ...geenExt, codexExtensie: true }, "win32");
  assert.ok(a.some((r) => r.startsWith("Codex gevonden")));
  assert.ok(!a.some((r) => r.includes("Geen Claude Code")));
});

test("het script draait, leest alleen en eindigt met 0", () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL("./gereedschap.mjs", import.meta.url))], { encoding: "utf8", timeout: 120000 });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Gereedschap op deze laptop/);
  assert.match(r.stdout, /De AI die nu meewerkt/);
  assert.match(r.stdout, /Andere AI-tools op deze laptop/);
  assert.doesNotMatch(r.stderr, /DeprecationWarning/);
});
