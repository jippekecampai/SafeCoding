import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DENY, voegToe } from "./installeer.mjs";

const script = fileURLToPath(new URL("./installeer.mjs", import.meta.url));
const draai = (map, ...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", env: { ...process.env, CLAUDE_CONFIG_DIR: map } });

test("voegToe: alleen toevoegen, eigen keuzes blijven staan", () => {
  const eigen = { model: "opus", permissions: { allow: ["Bash(npm test)"], deny: ["Read(~/.ssh/**)"] } };
  const { instellingen, wijzigingen } = voegToe(eigen);
  assert.equal(instellingen.model, "opus");
  assert.deepEqual(instellingen.permissions.allow, ["Bash(npm test)"]);
  assert.equal(instellingen.permissions.disableBypassPermissionsMode, "disable");
  assert.equal(instellingen.permissions.deny.filter((r) => r === "Read(~/.ssh/**)").length, 1, "geen dubbele regel");
  for (const r of DENY) assert.ok(instellingen.permissions.deny.includes(r));
  assert.equal(wijzigingen.length, DENY.length, "bypass + alle deny-regels behalve de al aanwezige");
  assert.equal(eigen.permissions.disableBypassPermissionsMode, undefined, "het origineel blijft onaangeroerd");
  assert.equal(voegToe(instellingen).wijzigingen.length, 0, "tweede keer: niets te doen");
});

test("voegToe: waarschuwt bij bypass of hooks uit, maar verandert dat niet zelf", () => {
  const { instellingen, waarschuwingen } = voegToe({ permissions: { defaultMode: "bypassPermissions" }, disableAllHooks: true });
  assert.equal(waarschuwingen.length, 2);
  assert.equal(instellingen.permissions.defaultMode, "bypassPermissions");
});

test("script: dry run schrijft niets, --uitvoeren maakt een back-up en schrijft", () => {
  const map = mkdtempSync(join(tmpdir(), "claude-"));
  writeFileSync(join(map, "settings.json"), JSON.stringify({ theme: "dark" }));
  const droog = draai(map);
  assert.equal(droog.status, 0, droog.stderr);
  assert.match(droog.stdout, /dry run/);
  assert.deepEqual(JSON.parse(readFileSync(join(map, "settings.json"), "utf8")), { theme: "dark" });
  const echt = draai(map, "--uitvoeren");
  assert.equal(echt.status, 0, echt.stderr);
  const s = JSON.parse(readFileSync(join(map, "settings.json"), "utf8"));
  assert.equal(s.theme, "dark");
  assert.equal(s.permissions.disableBypassPermissionsMode, "disable");
  assert.ok(readdirSync(map).some((f) => f.startsWith("settings.json.backup-")));
});

test("script: kapotte JSON wordt niet overschreven", () => {
  const map = mkdtempSync(join(tmpdir(), "claude-"));
  writeFileSync(join(map, "settings.json"), "{ kapot");
  const r = draai(map, "--uitvoeren");
  assert.equal(r.status, 1);
  assert.equal(readFileSync(join(map, "settings.json"), "utf8"), "{ kapot");
});
