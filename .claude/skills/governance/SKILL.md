---
name: governance
description: Afspraken over hoe je bouwt, beslist en verantwoordt - besluiten vastleggen, wijzigingen via pull requests, naamgeving en tags in Azure, eigenaarschap, het AI-register met risico-inschatting volgens de EU AI Act, en periodieke controles. Gebruik bij een nieuw project, een nieuwe resource, een nieuw AI-gebruik, "wie is verantwoordelijk", "AI Act", "compliance", "audit", of bij het opleveren van een release.
---

# Governance: afspraken die je kunt laten zien

Governance betekent: **je kunt aantonen wie wat besloten heeft, waarom, en dat het
volgens de afspraken is gebouwd.** Voor een leerproject houd je het licht, maar je doet
het wel, want later bij een echt project vraagt iemand er altijd om.

## 1. Beslissingen

- Elke keuze staat in `besluiten.md` (skill `grill-me`), met datum, reden en wie koos.
- Een besluit wijzigen = een nieuwe regel met de nieuwe keuze en een verwijzing naar de
  oude. Nooit de oude regel overschrijven.
- Grote keuzes (andere database, ander model, iets publiek maken) bespreek je met
  je begeleider voordat je bouwt.

## 2. Wijzigingen

- `main` is wat live staat. Je werkt op een branch en wijzigt via een **pull request**
  met het PR-sjabloon (de opleverchecklist zit erin).
- Zo is `main` beschermd, ook zonder betaald GitHub-abonnement:

  | Laag | Wat het tegenhoudt | Kan het om? |
  |---|---|---|
  | `pre-push`-hook | Een directe push naar `main`; geheimen; rode tests | Met `--no-verify`. De AI mag dat niet (guardrails); jij doet het niet. |
  | Workflow `veiligheid` | Uitrollen als guardrails, geheimen-scan of tests rood zijn (`needs`) | Nee: `uitrollen` is de enige weg naar Azure. |
  | Federated credential | Uitrollen vanaf een andere branch, een PR of een fork | Nee: Azure vertrouwt alleen `ref:refs/heads/main`. |
  | Policies in Azure | Dure diensten, regio's buiten de EU, sleutels, open storage | Alleen een eigenaar van het abonnement (je begeleider). |

- **Eerlijk over de grens:** GitHub zelf houdt een push naar `main` niet tegen. Branch
  protection en rulesets werken bij een **private** repo pas met een betaald abonnement
  (GitHub Pro, Team of Enterprise). Wat je via de webinterface of met `--no-verify` op
  `main` zet, wordt dus wel gecontroleerd door de workflow, maar niet vooraf
  tegengehouden. Heb je wel Pro of een publieke repo: zet branch protection op `main`
  aan (PR verplicht, workflow `veiligheid` moet groen). Bij klanten is dat altijd de
  standaard.
- Een deploy komt altijd van een commit op `main`, via de workflow, nooit van code die
  alleen op je laptop staat.

## 3. Azure: naamgeving en tags

- Namen: `<type>-<project>-<omgeving>`, bijvoorbeeld `ca-dashboard-dev`,
  `appi-dashboard-dev`. Kort type vooraan (`ca` Container App, `appi` Application
  Insights, `st` storage, `sql` database).
- **Tags op elke resource** die je aanmaakt:

  | Tag | Waarde |
  |---|---|
  | `eigenaar` | `sam` |
  | `project` | naam van je dashboard |
  | `omgeving` | `dev` of `prod` |
  | `data` | hoogste dataklasse in deze resource (skill `data-governance`) |

  ```bash
  az resource tag --ids <resource-id> --is-incremental \
    --tags eigenaar=sam project=mijn-dashboard omgeving=dev data=intern
  ```
- De policies op het abonnement zijn de harde kant van governance. Ze wijzigen of
  omzeilen = waarschuwing uit skill `azure-playground`.

## 4. Het AI-register

Gebruikt je dashboard een AI-model, houd dan in `besluiten.md` een sectie
**AI-register** bij, één regel per AI-functie:

```markdown
## AI-register

| Functie | Model + deployment | Doel | Welke data gaat erin | Dataklasse | Risico (AI Act) | Mens beslist? | Evaluatie | Eigenaar |
|---|---|---|---|---|---|---|---|---|
| Weeksamenvatting | gpt-4.1-mini / Standard / Sweden Central | Tekstsamenvatting van taakcategorieën | aantallen per categorie, geen namen | intern | minimaal; transparantieplicht | ja, alleen informatief | evals/samenvatting.jsonl, ≥ 90% | De leerling |
```

### Risico inschatten (EU AI Act, vereenvoudigd)
- **Verboden** (bijvoorbeeld mensen scoren op gedrag, emotieherkenning op het werk):
  niet bouwen.
- **Hoog risico** (beslissingen over mensen: werving, beoordeling, toegang tot
  diensten, kredietwaardigheid): **niet bouwen in de playground**; overleggen met je begeleider.
- **Beperkt risico / transparantie** (een chatbot, door AI gemaakte tekst): laat duidelijk
  zien dat het AI is ("Samenvatting door AI, kan fouten bevatten").
- **Minimaal** (een samenvatting van aantallen): mag, met de regels uit `foundry-veilig`.

Twijfel je in welke klasse iets valt: kies de hogere en vraag het na.

## 5. Periodieke controle (maandelijks, 15 minuten)

- [ ] Kosten: Cost Management, stand van het budget.
- [ ] Rechten: `az role assignment list -g rg-playground-sam` (skill `rbac`). Iets
      dat weg kan?
- [ ] Policy-compliance: Azure-portal → Policy → Compliance. Rood = uitzoeken.
- [ ] Resources die niet meer nodig zijn: opruimen.
- [ ] Dependabot-meldingen in GitHub.
- [ ] AI-register nog juist? Evaluaties nog groen (skill `evaluaties`)?

Zet de datum en de uitkomst in `besluiten.md` onder **Controles**.
