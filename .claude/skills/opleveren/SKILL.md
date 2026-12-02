---
name: opleveren
description: De controle voor elke commit, pull request of deploy - tests groen, geheimen-scan schoon, afhankelijkheden zonder hoge kwetsbaarheden, de beveiligingschecklist en besluiten.md nagelopen, kosten gecontroleerd. Gebruik bij "klaar", "commit", "push", "PR", "deploy", "live zetten", "opleveren", "is het af".
---

# Opleveren

Niets gaat naar GitHub of naar Azure zonder deze controle. Laat de uitkomst zien aan
De leerling: elke stap met de echte uitvoer, niet alleen "gedaan".

## 0. De guardrails

```bash
node .guardrails/controleer.mjs
```
Geen ✗. Zie je er een (bijvoorbeeld git-hooks uit of gitleaks ontbreekt): eerst
oplossen. Zonder hooks is er geen poort vóór GitHub.

## 1. Tests

```bash
npm test            # of: pytest
```
Alles groen. Laat het aantal tests zien. Zijn er nieuwe tests voor wat je net bouwde?
Zo niet: terug naar skill `test-eerst`.

## 2. Geheimen

```bash
gitleaks git --pre-commit --staged --redact   # dezelfde scan als de pre-commit-hook
git status --short                            # staat er een .env, .pem of exportbestand tussen?
```
Niets gevonden. Staat er iets in: niet committen, eerst oplossen. De pre-commit-hook doet
deze scan ook bij elke commit en de pre-push-hook over alles wat je pusht; `--no-verify`
gebruik je nooit.

## 3. Persoonsgegevens

Zitten er in de wijziging bestanden met data (`.csv`, `.json`, `.xlsx`, screenshots)? Is
het allemaal nepdata? Zie skill `pii-shield`.

## 4. Afhankelijkheden

```bash
npm audit --omit=dev     # of: pip-audit
```
Geen `high` of `critical`. Wel? Updaten, of in `besluiten.md` vastleggen waarom het hier
geen risico is.

## 5. Beveiligingschecklist

Loop de snelle zelfcontrole uit skill `veilig-bouwen` (§9) na en vink af:

- [ ] Geen geheimen in code; verbindingen via managed identity
- [ ] Zonder login: pagina's geven een redirect, `/api/*` geeft 401
- [ ] De API geeft alleen de velden uit de lijst; geen persoonsgegevens, geen interne id's
- [ ] Invoer wordt gevalideerd; SQL met parameters
- [ ] Foutmeldingen zonder stacktrace of interne details
- [ ] Security-headers staan aan; geen source maps; geen open CORS
- [ ] AI: tekst van buiten gemarkeerd, uitvoer gevalideerd, `max_tokens` gezet, guardrail actief
- [ ] Alles in een EU-regio, in `rg-playground-sam`
- [ ] Geen wijziging die een guardrail overrulet (policy, uitzondering, budget, rechten,
      NSG, Foundry-sleutels, guardrail, login). Wel? Rood punt: niet opleveren, eerst de
      waarschuwing uit skill `azure-playground` en overleg met je begeleider.

## 5b. Rechten, data, AI en zicht

- [ ] Rollen: `az role assignment list -g rg-playground-sam` klopt met de roltabel in
      `besluiten.md`; niets breder dan nodig (skill `rbac`)
- [ ] App-rollen: tests voor 401, 403 en 200 zijn groen
- [ ] Elke databron staat in het data-register met klasse en bewaartermijn (skill
      `data-governance`)
- [ ] AI gewijzigd? Evaluatie gedraaid, drempels gehaald, rapport in de PR (skill
      `evaluaties`); AI-register bijgewerkt (skill `governance`)
- [ ] Logs: geen persoonsgegevens, geen tokens, geen prompt-inhoud (skill `observability`)
- [ ] Nieuwe resources hebben de tags `eigenaar`, `project`, `omgeving`, `data`

## 6. Besluiten nalopen

Open `besluiten.md`. Elke regel onder "Zo bewijzen we het": is die gedaan? Zet een
vinkje of schrijf waarom niet. Een open punt meld je, je verstopt het niet.

## 7. Kosten (bij een deploy)

- Wat komt erbij en wat kost het per maand? Noem het.
- `min-replicas 0` op Container Apps?
- Huidige stand van het budget (Cost Management). Boven de €25: eerst overleggen.

## 8. Uitleggen

Laat de leerling in eigen woorden vertellen wat de wijziging doet en waarom hij veilig is.
Lukt dat niet, dan is hij nog niet klaar om live te gaan. Leg het dan samen uit tot het
wel lukt.

## 9. Pas dan

- **Commit** met een duidelijke boodschap: wat en waarom.
- **Push / pull request** alleen als de leerling erom vraagt. Gebruik het PR-sjabloon; daar staat
  deze checklist in.
- **Deploy** alleen na de controle hierboven, en daarna de buitenkant nog eens controleren
  (`curl` zonder login, zie `veilig-bouwen` §9).

## Eerlijk rapporteren

- Faalt een test: zeg het, met de uitvoer.
- Heb je een stap overgeslagen: zeg welke en waarom.
- Zeg niet "het werkt" of "het is veilig" als je dat niet hebt laten zien.
