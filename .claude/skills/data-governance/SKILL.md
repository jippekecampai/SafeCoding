---
name: data-governance
description: Afspraken over data - elke databron en elk veld classificeren, alleen data gebruiken met een doel, minimaliseren, bewaartermijnen, EU-opslag, wie er toegang heeft, waar de data vandaan komt en heen gaat (herkomst), en wanneer een DPIA nodig is. Gebruik bij een nieuwe databron, een nieuw veld, opslag, export, logging, data naar een AI-model, "mag ik deze data gebruiken", AVG, bewaren, verwijderen, of bij echte data in plaats van nepdata.
---

# Data-governance: weten welke data je hebt en wat ermee mag

Skill `pii-shield` zorgt dat persoonsgegevens niet lekken. Data-governance gaat een stap
verder: **voor elke databron weet je wat het is, waarom je het gebruikt, wie erbij kan,
hoe lang je het bewaart en waar het heen gaat.**

## 1. Classificeer elke bron en elk veld

| Klasse | Wat | Voorbeelden | Mag in het dashboard? | Mag naar het AI-model? |
|---|---|---|---|---|
| **Openbaar** | Mag iedereen zien | Feestdagen, publieke statistieken | ja | ja |
| **Intern** | Alleen eigen organisatie | Aantallen taken, categorieën, teamnamen | ja, achter login | ja |
| **Vertrouwelijk** | Beperkte groep; schade als het uitlekt | Persoonsgegevens, klantnamen, financiële cijfers per klant | alleen als `besluiten.md` het zegt, met rol (skill `rbac`) | **nee**, eerst anonimiseren of aggregeren |
| **Geheim** | Nooit in deze app | Wachtwoorden, BSN, medische of HR-gegevens, beveiligingsrapporten | **nee** | **nee** |

Hoogste klasse in een resource = de waarde van de tag `data` (skill `governance`).

## 2. Het data-register

In `besluiten.md` een sectie **Data-register**, één regel per bron:

```markdown
## Data-register

| Bron | Velden die we gebruiken | Klasse | Doel | Eigenaar van de bron | Opslag (waar, regio) | Bewaren | Wie heeft toegang | Gaat naar |
|---|---|---|---|---|---|---|---|---|
| nepdata/taken.json | id, categorie, status, week | intern | weektotalen tonen | De leerling | repo | n.v.t. (nepdata) | ontwikkelaars | dashboard, AI (alleen aantallen) |
```

Een bron die niet in het register staat, gebruik je niet.

## 3. De zes regels

1. **Doelbinding.** Alleen data gebruiken voor het doel in het register. Nieuw doel =
   nieuwe regel en opnieuw grillen.
2. **Minimalisatie.** Alleen de velden die je nodig hebt. Haal ze in de query al weg
   (`SELECT categorie, status`), niet pas in de browser.
3. **EU.** Opslag en verwerking alleen in de EU, ook back-ups en het AI-model (de
   policies dwingen dat af in Azure; controleer het zelf bij diensten buiten Azure).
4. **Bewaartermijn.** Per bron vastgelegd. Logs: 30 dagen (staat al zo). Caches en
   tussenresultaten: zo kort mogelijk. Wat over de termijn is, wordt automatisch
   verwijderd (lifecycle-regel, TTL, of een opruimjob).
5. **Toegang.** Alleen wie het nodig heeft, via een rol (skill `rbac`). De app leest met
   een managed identity met alleen leesrechten.
6. **Herkomst** (*lineage*). Je kunt per getal op het dashboard zeggen uit welke bron en
   welke berekening het komt. Zet dat in de code bij de functie en in het register.

## 4. Van nepdata naar echte data

Je bouwt met nepdata (harde regel). Wil je later een echte bron koppelen:
1. Grillen: welke bron, welke velden, welk doel (skill `grill-me`).
2. Classificeren en in het register zetten.
3. Bevat het persoonsgegevens? Dan eerst overleg met je begeleider. Bij grootschalige of
   gevoelige verwerking, of als mensen erdoor beoordeeld worden, is een **DPIA**
   (gegevensbeschermingseffectbeoordeling) nodig vóór je begint.
4. Kan het met aggregaten? Dan alleen aggregaten.
5. Evaluaties en tests blijven op nepdata draaien.

## 5. Data die je app maakt
Ook wat je app zelf maakt is data: logs, chatgeschiedenis, cache van AI-antwoorden,
exports. Zet ze in het register met klasse en bewaartermijn. Een export (CSV-download)
is een nieuwe manier waarop data naar buiten gaat: grillen en `pii-shield`.

## 6. Verwijderen kunnen
Je moet op verzoek data van één persoon kunnen vinden en verwijderen (AVG). Bouw je
iets met persoonsgegevens, schrijf dan meteen op hoe dat moet, en test het.
