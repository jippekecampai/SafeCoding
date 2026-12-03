# 1. Start hier

SafeCoding is je **gids** om veilig met AI te bouwen in Azure. Je maakt er een **eigen
kopie** van (Use this template). Die kopie is je lesboek én je werkplek: de regels, de
guardrails en de skills staan erin, en jij bouwt er je scripts, Bicep en notities in.

```
safecoding-sam/        ← jouw kopie van de gids (private, op GitHub en op je laptop)
  CLAUDE.md            ← de regels die Claude altijd volgt
  .claude/skills/      ← de skills (azure-veilig, grill-me, pii-shield, ...)
  .guardrails/         ← de guard hook en de controles
  .github/reis/        ← Cai, de reisbot, en de stappen in je issue
  voortgang.md         ← je profiel en hoe ver je bent
  besluiten.md         ← je keuzes
  (jouw werk)          ← scripts, main.bicep, notities, of je app
```

## Zo begin je

1. Maak je kopie met de knop **Start je reis** in de [README](../README.md#start-je-reis)
   (private).
2. Open in je kopie **Issues → Jouw SafeCoding-reis**. Cai zet daar stap 0 klaar:
   installeren, je kopie clonen, de git-hooks aan, en een branch `mijn-reis`.
3. Open de map in **Claude Desktop → Code → lokale sessie** en typ **hallo**.

Claude kijkt (met de PSA-koppeling van je MSP, als die er is) wie je bent, vraagt waar je de reis op wilt
richten en zegt wat er gaat gebeuren:

| Stap | Wat |
|---|---|
| 0 | Kennismaken: profiel, tools, route |
| 1 | Werken met Claude en de guardrails, een oefening met prompt-injectie |
| 2 | Je repo en accounts veilig: MFA, git-hooks, een geheimen-scan |
| A1–A8 | **Route azure (standaard):** je eigen resourcegroep veilig inrichten (policies, budget, rechten, NSG's, Key Vault, logging), alles als Bicep, en één klus uit je werk als script met dry run |

Wil je liever een eigen app bouwen: zeg het, dan wordt het de **route dashboard**
(hoofdstuk 3–15: een app met een AI-functie, van idee tot deploy achter login).

Iedereen doet elk hoofdstuk helemaal, in volgorde: de volledige uitleg (ook als je
ervaren bent; neem er de tijd voor), jij doet het, samen checken, een paar vragen. Stoppen mag altijd; volgende keer: "verder met de reis". Begrippen staan in de
[begrippenlijst](../.claude/skills/reis/references/begrippen.md).

Werk niet in de gewone chat van Claude: daar zijn geen guardrails. Zie
[03-claude-desktop.md](03-claude-desktop.md).

## Cai, de reisbot

Na elk hoofdstuk zet Claude het vinkje in `voortgang.md`. Jij commit en pusht dat:

```powershell
git add voortgang.md
git commit -m "Hoofdstuk A1"
git push
```

De workflow **reis** start dan, en Cai reageert in je issue:

- alles in orde: een tabel met wat hij controleerde, en de kaart voor de volgende stap;
- iets klopt nog niet: wat, en hoe je het oplost. Los het op en push opnieuw; Cai werkt
  dezelfde reactie bij;
- een waarschuwing (⚠️) is een tip, geen blokkade.

Cai controleert wat op GitHub te zien is: de guardrails staan er, er staat geen `.env` of
sleutel in Git, je profiel is ingevuld, en wat een hoofdstuk oplevert (zoals `main.bicep`
in A6). De checkvragen doet Claude met je; die kan Cai niet zien.

Reageert Cai niet? Kijk bij **Actions** of de workflow **reis** draaide. Staan Actions uit
in je organisatie, vraag dan je begeleider ze aan te zetten.

## Naslag

**Inloggen bij Azure.** Altijd in de dev-tenant **devtenant.onmicrosoft.com**, nooit in
de productietenant of bij een klant:

```powershell
az config set core.enable_broker_on_windows=false   # eenmalig: inloggen via de browser
az login --tenant devtenant.onmicrosoft.com
az account show --query "{tenant:tenantDefaultDomain, abonnement:name}" -o table
```

**Je werk naar `main`.** Je werkt op `mijn-reis`. Wil je iets op `main` hebben (bijvoorbeeld
aan het eind, of voor het uitrollen in de route dashboard): open op GitHub een pull request
van `mijn-reis` naar `main`. De workflow `veiligheid` controleert hem; is hij groen, merge je
hem zelf.

**De gids bijwerken.** Komen er in de gids van je MSP nieuwe regels of skills bij, dan haal
je die zo op. Alleen de bestanden van de guardrails en de reis worden vervangen; je eigen
werk en `voortgang.md` blijven staan. Typ het zelf (Claude mag de guardrails niet
aanpassen):

```powershell
git remote add gids https://github.com/JOUW-MSP/SafeCoding.git   # eenmalig; je begeleider geeft de link
git fetch gids
git switch -c gids-bijwerken
git checkout gids/main -- CLAUDE.md .claude .guardrails .githooks .github/workflows .github/reis .gitattributes
git commit -m "Gids bijgewerkt"
git push -u origin gids-bijwerken
```

Open daarna een pull request en merge hem als `veiligheid` groen is. Daarna terug naar je
eigen branch, met de nieuwe versie erin: `git switch mijn-reis` en `git pull origin main`.

Verder: [02-werkwijze.md](02-werkwijze.md).
