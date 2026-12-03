// Tests voor het starten van een cursus en het startscript:  node --test scripts/cursus-starten.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { leesArgumenten, plan, gebruiker } from "./cursus-starten.mjs";
import { branchActie, BRANCH } from "./starten.mjs";

const basis = { leerling: "sam-jansen", owner: "VelzArt", naam: "safecoding-sam-jansen", template: "VelzArt/SafeCoding", begeleider: "erik-b" };

test("argumenten: gebruikersnaam (ook met @), opties en --uitvoeren", () => {
  assert.deepEqual(leesArgumenten(["@sam-jansen", "--owner", "VelzArt", "--uitvoeren"]), { leerling: "sam-jansen", owner: "VelzArt", naam: "", begeleider: "", uitvoeren: true });
  assert.equal(leesArgumenten([]).uitvoeren, false, "standaard een dry run");
});

test("plan: kopie, LEERLING, BEGELEIDER, toegang, Cai starten, in die volgorde", () => {
  const p = plan(basis);
  assert.deepEqual(p.map((s) => s.gh.slice(0, 2).join(" ")), ["repo create", "variable set", "variable set", "api --method", "workflow run"]);
  assert.deepEqual(p[0].gh.slice(0, 6), ["repo", "create", "VelzArt/safecoding-sam-jansen", "--private", "--template", "VelzArt/SafeCoding"]);
  assert.ok(p[1].gh.includes("sam-jansen") && p[2].gh.includes("erik-b"));
  assert.equal(p[3].gh[3], "repos/VelzArt/safecoding-sam-jansen/collaborators/sam-jansen");
  assert.ok(p[3].gh.includes("permission=push"), "schrijven, geen admin");
});

test("plan zonder begeleider: geen BEGELEIDER-stap", () => {
  assert.equal(plan({ ...basis, begeleider: "" }).length, 4);
});

test("plan weigert onzin in namen (geen injectie in gh-argumenten of paden)", () => {
  for (const leerling of ["", "sam jansen", "sam;rm -rf /", "../x", "-sam", "a".repeat(40)]) {
    assert.throws(() => plan({ ...basis, leerling }), /gebruikersnaam/, leerling);
  }
  assert.throws(() => plan({ ...basis, naam: ".." }), /repo-naam/);
  assert.throws(() => plan({ ...basis, naam: "a/b" }), /repo-naam/);
  assert.throws(() => plan({ ...basis, template: "geen-repo" }), /gids/);
  assert.equal(gebruiker("Sam-Jansen1"), "Sam-Jansen1");
});

test("startscript: branch maken, wisselen of blijven", () => {
  assert.equal(branchActie("main", ["main"]), "maak");
  assert.equal(branchActie("main", ["main", BRANCH]), "wissel");
  assert.equal(branchActie("", ["main"]), "maak");
  assert.equal(branchActie("mijn-reis", ["main", "mijn-reis"]), "blijf");
  assert.equal(branchActie("iets-anders", ["main"]), "blijf");
});

test("leerling is de eigenaar: geen uitnodiging (de eigenaar kan geen medewerker worden)", () => {
  assert.equal(plan({ ...basis, leerling: "velzart" }).some((s) => s.gh.includes("api")), false);
});

test("leerling is ook de begeleider, maar niet de eigenaar: wel een uitnodiging", () => {
  const p = plan({ ...basis, owner: "Github-campai", template: "Github-campai/SafeCoding", leerling: "jippekecampai", begeleider: "jippekecampai", begeleiderToegang: true });
  assert.deepEqual(p.filter((s) => s.gh.includes("api")).map((s) => s.gh[3]), ["repos/Github-campai/safecoding-sam-jansen/collaborators/jippekecampai"]);
});

test("gedeeld account als eigenaar: de begeleider krijgt ook toegang", () => {
  const p = plan({ ...basis, owner: "Github-campai", template: "Github-campai/SafeCoding", begeleider: "jippekecampai", begeleiderToegang: true });
  const toegang = p.filter((s) => s.gh.includes("api")).map((s) => s.gh[3]);
  assert.deepEqual(toegang, ["repos/Github-campai/safecoding-sam-jansen/collaborators/sam-jansen", "repos/Github-campai/safecoding-sam-jansen/collaborators/jippekecampai"]);
  assert.equal(leesArgumenten(["sam", "--begeleider", "@jippekecampai"]).begeleider, "jippekecampai");
});
