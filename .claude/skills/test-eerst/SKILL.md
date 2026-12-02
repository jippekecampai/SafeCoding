---
name: test-eerst
description: Schrijft eerst een falende test en daarna pas de code (test-driven development), en maakt van de acceptatiecriteria in besluiten.md echte tests, inclusief beveiligingstests. Gebruik bij elke nieuwe functie, elke bugfix en voor elke oplevering. Ook bij "test", "werkt het", "hoe weet ik dat dit klopt", "bug", "fix".
---

# Test eerst

Een AI schrijft snel code die er goed uitziet. Of hij ook doet wat je wilt, weet je
pas als een test het bewijst. En een test die je vóór de code schrijft, dwingt je om
eerst te bedenken wat "goed" eigenlijk is.

## De cyclus: rood, groen, opruimen

1. **Rood** — schrijf één kleine test voor het gedrag dat je wilt. Draai hem. Hij moet
   **falen**, en om de juiste reden (de functie bestaat nog niet of geeft het verkeerde
   antwoord). Faalt hij niet? Dan test hij niets.
2. **Groen** — schrijf de kleinste code waarmee de test slaagt. Niet meer.
3. **Opruimen** — maak de code netter. De tests blijven groen.

Laat de leerling bij stap 1 meekijken: "dit is de test, dit is wat hij controleert, en zo
faalt hij nu". Zo leert de leerling tests lezen.

## Wat test je

| Soort | Wat | Voorbeeld voor een dashboard |
|---|---|---|
| **Unit** | Eén functie, zonder netwerk of database | `berekenWeektotaal([...])` geeft het goede getal; lege lijst geeft 0, geen fout |
| **API** | Een endpoint met nepdata | `GET /api/samenvatting` geeft 200 en precies de velden `week`, `aantal` |
| **Beveiliging** | Dat de grens werkt | Zonder login: 401. Velden `email`, `naam`, `id` komen nooit in het antwoord voor. Rare invoer (`'; DROP TABLE`) geeft een nette 400 |
| **Handmatig** | Wat je niet makkelijk automatiseert | In een privévenster de URL openen: je moet naar de login gaan |

**Beveiligingstests zijn net zo belangrijk als functionele tests.** Elke regel onder
"Zo bewijzen we het" in `besluiten.md` krijgt een test.

## Goede tests

- Testen **gedrag**, niet de binnenkant. "De API geeft geen e-mailadressen terug", niet
  "functie X roept functie Y aan".
- Gebruiken **nepdata** met overduidelijk nepnamen (`Test Gebruiker 1`,
  `gebruiker1@example.com`). Nooit een kopie van echte data.
- Testen ook de randgevallen: leeg, heel groot, ontbrekend veld, verkeerd type, geen
  login.
- Zijn snel en draaien zonder internet of Azure. Wat Azure nodig heeft (het AI-model),
  vervang je in de test door een nepversie (mock).
- Een beveiligingstest heeft ook een controle dat hij iets vindt: "er zijn meer dan 0
  endpoints getest". Anders kan hij ongemerkt leeg draaien en altijd groen zijn.

## Gereedschap

Kies wat bij de taal van het project past en leg het vast in `besluiten.md`:

- JavaScript/TypeScript: `vitest` (snel, weinig instellen) of de ingebouwde `node --test`.
- Python: `pytest`.
- Zet het testcommando in de README van het project en in de GitHub Actions-workflow
  (`npm test` of `pytest`), zodat het bij elke push draait.

## Nooit doen

- **Nooit een test aanpassen om hem groen te krijgen**, tenzij de test zelf fout was.
  Leg dan uit waarom. Een beveiligingstest pas je niet aan; je past de code aan.
- Geen test overslaan (`.skip`, `xit`) zonder reden in een commentaar en een taak om
  hem terug te zetten.
- Niet zeggen "het werkt" zonder dat je de tests hebt gedraaid en de uitvoer hebt
  laten zien.
