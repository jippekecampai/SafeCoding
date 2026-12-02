---
name: grill-me
description: Ondervraagt een plan, één vraag tegelijk, tot elke keuze over gebruikers, data, beveiliging, kosten en testen vastligt, en schrijft de uitkomst in besluiten.md. Gebruik voordat je iets nieuws bouwt of iets wijzigt dat raakt aan login, data, AI, Azure of wat er online komt. Ook bij "grill me", "ondervraag mijn plan", "ik wil een dashboard maken", "nieuwe feature", "hoe zal ik dit aanpakken".
---

# Grill me

Bijna elk beveiligingsprobleem is een keuze die niemand bewust heeft gemaakt. Grillen
zorgt dat elke keuze wél bewust gemaakt wordt, vóór de eerste regel code. Het is ook
de beste manier om te leren: je moet je eigen plan kunnen uitleggen.

## Spelregels

1. **Eén vraag tegelijk, als keuzevraag** (`AskUserQuestion`, zie CLAUDE.md "Vragen
   stellen"). Wacht op het antwoord. Een antwoord kan de volgende vraag
   overbodig maken of een nieuwe vraag openen.
2. **Altijd met jouw aanbeveling.** Geef bij elke vraag: je aanbevolen antwoord, de
   reden in één zin, en wat er verandert als de leerling iets anders kiest. Bied 2 tot 4
   opties; markeer de aanbeveling met "(aanbevolen)", maar zet hem niet steeds bovenaan.
3. **Zoek eerst zelf.** Wat je uit de code, `besluiten.md`, de docs of Azure kunt halen,
   vraag je niet. Meld wat je vond: "je gebruikt al Entra-login, dus die vraag sla ik over".
4. **Geen vragen over vaste regels.** Wat in `CLAUDE.md` onder "Harde regels" staat, is
   geen keuze (geheimen niet in code, alleen EU, login verplicht, nepdata). Vraag alleen
   waar echt iets te kiezen valt. Wil het plan van een vaste regel afwijken, dan is de
   vraag: "waarom, en heeft je begeleider dat goedgekeurd?".
5. **Uitleggen mag.** Gebruik je een begrip dat de leerling misschien niet kent (managed
   identity, CORS, scale-to-zero), leg het dan in één zin uit binnen de vraag.
6. **Stop als alles beslist is**, niet eerder. Zegt de leerling "kies jij maar", neem dan je
   aanbeveling over en zet dat zichtbaar in de besluitenlijst ("gekozen door: agent,
   op verzoek").

## Volgorde van de takken

Werk de takken in deze volgorde af. Latere antwoorden hangen af van eerdere.

| # | Tak | Typische vragen |
|---|---|---|
| 1 | **Doel** | Welk probleem lost het dashboard op? Voor wie? Wat is de kleinste versie die al nuttig is? Wat bouwen we bewust níét? |
| 2 | **Wie** | Wie logt in? Alleen mensen uit de eigen organisatie? Zijn er rollen (kijker, beheerder)? Wat ziet iemand zonder login (antwoord: niets)? |
| 3 | **Welke data** | Waar komt de data vandaan? Welke klasse heeft elk veld (openbaar, intern, vertrouwelijk, geheim)? Kan het met aantallen of totalen? Hoe lang bewaren we het? Wat is de nepdata waarmee we bouwen? (skill `data-governance`) |
| 4 | **Wat mag iemand doen** | Alleen kijken, of ook iets wijzigen? Welke app-rollen (lezer, beheerder)? Welke Azure-rollen heeft de app nodig, op welke scope? Als wijzigen: kan het terug? (skill `rbac`) |
| 5 | **AI** | Gebruikt het dashboard een model? Waarvoor precies? Eén aanroep of meer stappen? Welke context gaat erheen (nooit persoonsgegevens)? Wat als het model onzin of iets kwaadaardigs teruggeeft? Welk risico volgens de AI Act? Hoe evalueren we het? (skills `orchestratie-en-context`, `evaluaties`, `governance`) |
| 6 | **Waar draait het** | Container App, Static Web App of iets anders? Welke regio? Wat kost het per maand? Hoe komt de code erop (handmatig of GitHub Actions)? |
| 7 | **Hoe bewijzen we het** | Welke tests en evaluaties? Wat test je handmatig met en zonder login, en zonder rol? Wat wil je in productie kunnen zien (logs, fouten, tokens)? Hoe zie je dat het budget niet ontspoort? (skill `observability`) |

Per tak hoef je niet alle vragen te stellen: alleen wat nog openstaat.

## Voorbeeld van een goede vraag

> **Vraag 3 van ongeveer 12 — Data**
> Waar komt de data voor het dashboard vandaan?
>
> 1. **Een CSV- of JSON-bestand met nepdata in de repo (aanbevolen)** — je kunt meteen
>    bouwen en testen, en er kan niets lekken. Later vervang je het door een echte bron.
> 2. Azure SQL Database, gratis aanbod — echte database, maar meer werk en je moet over
>    toegang nadenken.
> 3. Een externe API — afhankelijk van een ander, en er is waarschijnlijk een sleutel nodig.
>
> Als je 2 of 3 kiest, stel ik daarna nog vragen over hoe het dashboard inlogt bij die
> bron (managed identity in plaats van een wachtwoord).

## Uitkomst: `besluiten.md`

Sluit af met een tabel in `besluiten.md` in de root van het project (maak het bestand
aan of vul het aan, overschrijf nooit eerdere besluiten maar zet er een datum bij):

```markdown
## Besluiten — <onderwerp> — <datum>

| # | Tak | Besluit | Reden | Gekozen door |
|---|-----|---------|-------|--------------|
| 1 | Doel | Dashboard toont aantal open taken per week | Kleinste nuttige versie | De leerling |
| 2 | Wie | Alleen login met Entra ID, eigen tenant | Niets publiek | vaste regel |
| … |

### Zo bewijzen we het
- [ ] Test: zonder login geeft `/` en `/api/*` een 401 of een redirect naar login
- [ ] Test: de API geeft nooit een veld `email` of `naam` terug
- [ ] …
```

De regels onder "Zo bewijzen we het" zijn de acceptatiecriteria. Skill `test-eerst`
maakt er tests van; skill `opleveren` loopt ze na. **Een besluit dat niet in
`besluiten.md` staat, is niet genomen.**

## Ook voor bestaande code

Vraagt de leerling "check mijn plan" of "is dit een goed idee", grill dan hetzelfde, maar
begin met lezen: wat staat er al, welke keuzes zijn al (onbewust) gemaakt? Stel die als
vraag: "nu staat CORS op `*`. Was dat een keuze? Ik raad aan alleen je eigen domein toe
te staan, omdat …".
