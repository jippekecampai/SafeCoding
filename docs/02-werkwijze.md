# 2. De werkwijze: grillen, testen, bouwen, controleren

## Waarom zo?

Een AI schrijft in een paar seconden honderd regels code die er goed uitzien. Het gevaar
zit niet in de code die fout is en crasht; dat zie je meteen. Het gevaar zit in code die
**werkt** maar iets doet wat je niet bedoelde: data aan de verkeerde persoon laten zien,
een sleutel in de code laten staan, een pagina zonder login online zetten.

Daarom bouw je met AI altijd in deze volgorde:

```
 ┌──────────┐   ┌────────┐   ┌────────────┐   ┌─────────┐   ┌─────────────┐
 │ 1 Grillen│──▶│ 2 Plan │──▶│ 3 Test eerst│──▶│4 Bouwen │──▶│5 Controleren│
 └──────────┘   └────────┘   └────────────┘   └─────────┘   └─────────────┘
  besluiten.md   10 regels     rode test       groene test    opleveren
```

| Stap | Skill | Wat jij doet | Wat de AI doet |
|---|---|---|---|
| 1. Grillen | `grill-me` | Vragen beantwoorden, kiezen | Eén vraag tegelijk, met aanbeveling; schrijft `besluiten.md` |
| 2. Plan | - | "Akkoord" geven of bijsturen | Kort plan: bestanden, aanpak, hoe te bewijzen |
| 3. Test eerst | `test-eerst` | De test lezen: snap je wat hij controleert? | Schrijft een test die faalt |
| 4. Bouwen | `veilig-bouwen` | Meekijken, vragen stellen | Code tot de test slaagt |
| 5. Controleren | `opleveren` | Uitleggen wat de code doet | Tests, geheimen-scan, audit, checklist |

De andere skills (`pii-shield`, `geheimen-bewaker`, `agent-veiligheid`, `azure-playground`,
`foundry-veilig`) springen vanzelf bij als de taak erom vraagt.

## Een voorbeeld

> **Jij:** Grill me: ik wil een dashboard dat laat zien hoeveel taken er per week af zijn.
>
> **Claude:** Vraag 1 van ongeveer 10, Doel. Wie gaat dit dashboard gebruiken?
> 1. Alleen jij, om te leren (aanbevolen voor de eerste versie): dan houden we login en
>    rollen simpel.
> 2. Een team van je organisatie: dan stel ik straks vragen over rollen.
> …
>
> *(tien vragen later)*
>
> **Claude:** Alles ligt vast. Ik heb `besluiten.md` bijgewerkt. Plan:
> 1. Nepdata-generator in `scripts/nepdata.ts` (50 taken, nepnamen)
> 2. Functie `weektotalen()` met tests
> 3. API `GET /api/weektotalen`, alleen velden `week` en `aantal`
> 4. Test: zonder login 401
> Akkoord?
>
> **Jij:** Akkoord.
>
> **Claude:** Eerst de test. Deze test controleert dat `weektotalen([])` een lege lijst
> geeft en dat drie taken in dezelfde week samen `aantal: 3` worden. Hij faalt nu, omdat
> de functie nog niet bestaat: *(uitvoer)*.

## Goede gewoontes

- **Vraag "waarom?"** zo vaak als je wilt. De AI moet het kunnen uitleggen; zo niet, dan
  is het een slecht teken.
- **Kleine stappen.** Eén functie, één scherm, één endpoint tegelijk. Commit na elke
  groene stap.
- **Lees elke wijziging** voordat je hem accepteert. Claude laat een diff zien: groen is
  erbij, rood is weg.
- **Eerst lokaal, dan Azure.** Pas als het lokaal werkt en alle tests groen zijn, rol je uit.
- **Kijk naar de kosten.** Na elke deploy: Cost Management in de Azure-portal.

## Waar het vaak misgaat

| Valkuil | Hoe je het voorkomt |
|---|---|
| "Even snel" een API-sleutel in de code | Er zijn geen sleutels: Foundry gebruikt je login. Zie `foundry-veilig`. |
| Een echte export als testdata | Nepdata-script. Zie `pii-shield`. |
| Login uitzetten "om te testen" | `DEV_GEBRUIKER` lokaal; nooit in productie. |
| CORS op `*` omdat de browser klaagt | Frontend en API op hetzelfde domein; dan is CORS niet nodig. |
| Een package die de AI voorstelt en die niet bestaat | Altijd controleren op npmjs.com. |
| Policy-fout in Azure en dan "omweg zoeken" | De policy vertelt je wat de veilige keuze is. Zie `azure-playground`. |
| "Het werkt" zonder tests | Geen test, geen oplevering. |

## Je Azure-playground

Wat er klaarstaat, wat het kost en welke guardrails er zijn: skill
[`azure-playground`](../.claude/skills/azure-playground/SKILL.md). Kort:

- Je eigen resourcegroep (staat in `voortgang.md`), jij bent Owner.
- €50 per maand; mail bij €25 en €40.
- Alleen EU, alleen goedkope diensten, alles achter login en HTTPS.
- Een Container Apps-omgeving in een eigen netwerk met firewall (NSG) staat klaar.
- Een AI-model (`gpt-4.1-mini`) met strenge guardrail staat klaar, zonder sleutels.
