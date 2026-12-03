# 1. Start hier

SafeCoding is je **gids** om veilig met AI te bouwen in Azure. Hij bevat de regels, de
guardrails en de skills. Bouwen doe je in een **eigen repo**; die maak je in hoofdstuk 2.

```
SafeCoding/            ← de gids (hier bouw je niet in)
  CLAUDE.md            ← de regels die Claude altijd volgt
  .claude/skills/      ← de skills (azure-veilig, grill-me, pii-shield, ...)
  starter/             ← basisbestanden voor je eigen repo
  scripts/             ← zet alles in je eigen repo

mijn-azure/            ← jouw eigen repo: je scripts, Bicep en notities
  CLAUDE.md, .claude/  ← gekopieerd uit SafeCoding
  voortgang.md         ← je profiel en hoe ver je bent
  besluiten.md         ← je keuzes
```

## Zo begin je

1. 🖥️ Open een **terminal** (<kbd>⊞ Win</kbd>, typ `Terminal`, <kbd>Enter</kbd>) en installeer en clone
   zoals in de [README](../README.md).
2. Open **Claude Desktop** → **Code** → lokale sessie → map `SafeCoding`.
3. Typ **hallo**.

Claude kijkt (met de PSA-koppeling van je MSP, als die er is) wie je bent, vraagt waar je de reis op wilt
richten en zegt wat er gaat gebeuren:

| Stap | Wat |
|---|---|
| 0 | Kennismaken: profiel, tools, route |
| 1 | Werken met Claude en de guardrails, een oefening met prompt-injectie |
| 2 | Je eigen repo, met git-hooks en een geheimen-scan |
| A1–A8 | **Route azure (standaard):** je eigen resourcegroep veilig inrichten (policies, budget, rechten, NSG's, Key Vault, logging), alles als Bicep, en één klus uit je werk als script met dry run |

Wil je liever een eigen app bouwen: zeg het, dan wordt het de **route dashboard**
(hoofdstuk 3–15: een app met een AI-functie, van idee tot deploy achter login).

Iedereen doet elk hoofdstuk helemaal, in volgorde: de volledige uitleg (ook als je
ervaren bent; neem er de tijd voor), jij doet het, samen checken, een paar vragen. Stoppen mag altijd; volgende keer: "verder met de reis". Begrippen staan in de
[begrippenlijst](../.claude/skills/reis/references/begrippen.md).

Werk niet in de gewone chat van Claude: daar zijn geen guardrails. Zie
[03-claude-desktop.md](03-claude-desktop.md).

## Naslag: de stappen uit hoofdstuk 2

Dit doe je samen met Claude. Hier staan ze om later terug te lezen.

**Je eigen repo maken.** Maak op GitHub een nieuwe **private** repo, bijvoorbeeld
`mijn-azure`, en zet de regels erin:

```powershell
# vanuit de map SafeCoding
./scripts/nieuw-project.ps1 -Doel ..\mijn-azure
cd ..\mijn-azure
git init -b main
git config core.hooksPath .githooks     # de git-hooks aan
node .guardrails/controleer.mjs               # alles ✓?
git add .
git commit -m "Start met SafeCoding-regels"
git remote add origin https://github.com/JOUW-GITHUB-NAAM/mijn-azure.git   # Claude vult je naam in
git push -u origin main
```

Op macOS/Linux: `./scripts/nieuw-project.sh ../mijn-azure`. Zet op GitHub bij
**Settings → Code security** "Dependabot alerts" en "Secret scanning" aan.

**Inloggen bij Azure.** Altijd in de dev-tenant **devtenant.onmicrosoft.com**, nooit in
de productietenant of bij een klant:

```powershell
az config set core.enable_broker_on_windows=false   # eenmalig: inloggen via de browser
az login --tenant devtenant.onmicrosoft.com
az account show --query "{tenant:tenantDefaultDomain, abonnement:name}" -o table
```

**Verder in je eigen repo.** Open `mijn-azure` in het Code-tabblad en typ **"verder met de
reis"**. Je profiel en vinkjes zijn meegekomen.

**De regels bijwerken.** Komen er in SafeCoding nieuwe regels of skills bij:

```powershell
cd SafeCoding; git pull
./scripts/nieuw-project.ps1 -Doel ..\mijn-azure -Bijwerken
```

`-Bijwerken` vervangt alleen de beheerde bestanden (`CLAUDE.md`, `.claude/`, `.guardrails/`,
`.githooks/`, de workflow). Je eigen bestanden blijven staan.

Verder: [02-werkwijze.md](02-werkwijze.md).
