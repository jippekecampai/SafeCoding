# Besluiten

Hier staan alle keuzes voor dit project, met de reden en wie ze nam. De agent vult dit
aan na elke grill-sessie (skill `grill-me`). Een besluit dat hier niet staat, is niet
genomen. Overschrijf oude besluiten niet: zet er een nieuw blok met datum onder.

## Vaste regels (uit CLAUDE.md, geen keuze)

| Regel | Reden |
|---|---|
| Login verplicht met Entra ID, alleen de eigen tenant | Niets publiek |
| Geen geheimen in code; managed identity | Een sleutel kan lekken, een identity niet |
| Alleen nepdata in de repo en in tests | AVG |
| Alleen EU-regio's, alleen mijn eigen resourcegroep | AVG en budget |
| AI-modellen alleen met `guardrail-strikt` | Veiligheid |

## Besluiten — <onderwerp> — <datum>

| # | Tak | Besluit | Reden | Gekozen door |
|---|-----|---------|-------|--------------|
| 1 | Doel | | | |
| 2 | Wie | | | |
| 3 | Data | | | |
| 4 | Doen | | | |
| 5 | AI | | | |
| 6 | Waar | | | |
| 7 | Bewijs | | | |

### Zo bewijzen we het

- [ ] Zonder login geven `/` en `/api/*` een redirect of 401
- [ ] De API geeft nooit persoonsgegevens of interne id's terug
- [ ] Ingelogd zonder app-rol geeft 403
- [ ] …

## Data-register (skill `data-governance`)

| Bron | Velden die we gebruiken | Klasse | Doel | Eigenaar van de bron | Opslag (waar, regio) | Bewaren | Wie heeft toegang | Gaat naar |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## Rollen (skill `rbac`)

### Azure RBAC

| Wie | Rol | Scope | Waarom | Datum |
|---|---|---|---|---|
| | | | | |

### App-rollen

| Rol | Mag | Wie heeft hem |
|---|---|---|
| `Dashboard.Lezer` | | |

## AI-register (skill `governance`)

| Functie | Model + deployment | Doel | Welke data gaat erin | Dataklasse | Risico (AI Act) | Mens beslist? | Evaluatie | Eigenaar |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## Controles (skill `governance` §5)

| Datum | Kosten | Rechten | Policy-compliance | Opgeruimd | Evaluaties | Door |
|---|---|---|---|---|---|---|
| | | | | | | |
