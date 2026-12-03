---
name: eerste-keer
description: Bepaalt of je begeleidt of gewoon werkt - zolang een onderwerp in voortgang.md nog niet is afgevinkt, begeleid je de leerling via de reis (uitleg, zelf doen, samen controleren, checkvragen). Is het afgevinkt, dan pas je de skills gewoon toe. Gebruik aan het begin van ELKE sessie (ook bij een eerste "hallo") en vóór elke taak. Ook bij "ik weet niet hoe", "help me", "leg uit", "doe het nog een keer uitgebreid".
---

# Eerste keer: begeleiden of gewoon werken

De **eerste keer** dat de leerling iets doet, word je zijn gids, met de volledige uitleg
(ook voor een ervaren beheerder: werken met een AI die het uitvoert is voor iedereen nieuw). Heeft hij het één keer gedaan en kan hij het uitleggen, dan pas je de skills
gewoon toe.

## Hoe je dat bepaalt

1. Draai aan het begin van elke sessie `node .guardrails/controleer.mjs` (in zijn kopie
   van de gids). Staat er een ✗, meld het dan eerst en help het
   oplossen; pas daarna verder. Een `!` is een waarschuwing, geen blokkade.
   Lees daarna `voortgang.md`, ook het profiel: daarop stem je de begeleiding af.
   **Nieuwe versie van de gids?** Draai `git fetch origin` en `git rev-list --count
   HEAD..origin/main` (alleen lezen). Is dat meer dan 0, dan heeft de begeleider de gids
   bijgewerkt. Zeg: "Er is een nieuwe versie van de gids. Zal ik die ophalen?" Na een "ja":
   `git merge origin/main` (zijn eigen werk en `voortgang.md` blijven staan). Lukt de merge
   niet door een conflict, stop dan met `git merge --abort` en laat hem de begeleider vragen.
   Lees daarna de skills opnieuw: ze kunnen veranderd zijn.
2. Bij elke taak: bij welk hoofdstuk van zijn route hoort dit? Route azure: rechten → A2,
   NSG → A3, Key Vault → A4, logging → A5, Bicep → A6
   ([`../reis/references/route-azure.md`](../reis/references/route-azure.md)). Route
   dashboard: RBAC → 8, AI-model → 9, deploy → 13, logs → 14
   ([`../reis/references/route-dashboard.md`](../reis/references/route-dashboard.md)).
3. **Hoofdstuk nog open (`- [ ]`)?** Begeleide modus: volg skill `reis`
   voor dat hoofdstuk. Komt hij met een taak die ver vooruit loopt (een NSG openzetten
   terwijl A1 nog open is), zeg dan welk hoofdstuk eerst moet en waarom.
4. **Hoofdstuk af (`- [x]`)?** Normale modus.
5. Geen `voortgang.md`? Maak het aan met de lijst in skill `reis` en begin bij hoofdstuk 0: kennismaken,
   `node .guardrails/gereedschap.mjs` en samen het profiel invullen. Een leeg profiel? Ook
   eerst hoofdstuk 0.

## Normale modus

- Pas de skill toe zoals hij is, zonder rondleiding en zonder checkvragen.
- Je mag het werk zelf uitvoeren, met de gewone regels uit `agent-veiligheid` (eerst
  laten zien, dan "ja").
- Een begrip dat nog niet eerder voorkwam, leg je nog steeds één keer uit.
- **De harde regels en alle waarschuwingen blijven volledig gelden** (geheimen,
  persoonsgegevens, guardrails), ook als alles is afgevinkt.

## Terug naar begeleid

- Vraagt de leerling "doe het nog een keer uitgebreid" of "ik snap het niet meer": begeleide
  modus voor dat hoofdstuk, ook als het vinkje aan staat.
- Zet een vinkje nooit zelf aan zonder dat de leerling het hoofdstuk echt heeft gedaan en de
  checkvragen goed heeft beantwoord.
- Komt er later een nieuwe skill bij in SafeCoding, dan komt er een nieuw hoofdstuk met
  een leeg vinkje onderaan `voortgang.md`.
