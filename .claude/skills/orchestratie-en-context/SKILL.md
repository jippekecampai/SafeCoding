---
name: orchestratie-en-context
description: Hoe je AI-stappen aan elkaar koppelt (orchestration) en wat je het model meegeeft (context management) - de code houdt de regie, vaste stappen, tool-allowlist, maximum aantal stappen, timeouts en retries, mens-in-de-lus, en minimale, gemarkeerde context binnen een tokenbudget. Gebruik bij agents, tools/function calling, ketens van modelaanroepen, RAG, chatgeschiedenis, lange prompts, "het model vergeet", "te duur", of een AI-functie met meer dan één stap. Ook voor hoe je zelf met Claude werkt (context van je eigen sessie).
---

# Orchestratie en context

## Deel 1 — Orchestratie: de code houdt de regie

*Orchestratie* is hoe je stappen aan elkaar koppelt: data ophalen, model aanroepen,
antwoord controleren, tonen. De hoofdregel: **jouw code bepaalt de volgorde, het model
voert één afgebakende taak uit.**

### Kies de eenvoudigste vorm die werkt

| Vorm | Wanneer | Risico |
|---|---|---|
| **1. Eén aanroep** (aanbevolen) | Samenvatten, classificeren, tekst maken | Laag |
| **2. Vaste keten** in code: stap A → B → C | Eerst classificeren, dan samenvatten per categorie | Laag; elke stap is te testen |
| **3. Model kiest uit tools** (function calling) | Alleen als 1 en 2 echt niet volstaan | Hoger: het model beslist wat er gebeurt |
| 4. Meerdere agents die elkaar aansturen | Niet in dit leerproject | Hoog en duur |

Leg de keuze vast in `besluiten.md`. Wil de leerling vorm 3 of 4: eerst grillen.

### Regels voor elke vorm
- **Allowlist van tools.** Het model mag alleen tools aanroepen die jij expliciet
  toestaat. Begin met tools die alleen **lezen**.
- **Elke toolaanroep valideren** in code: bestaat de tool, kloppen de argumenten
  (`zod`/`pydantic`), mag deze gebruiker dit (skill `rbac`)? Het model vraagt; de code
  beslist.
- **Schrijven of iets versturen = mens-in-de-lus.** Toon wat er gaat gebeuren en laat de
  gebruiker op "bevestig" klikken. Het model voert nooit zelf een schrijfactie uit.
- **Grenzen:** maximaal 5 stappen per verzoek, een timeout per aanroep (bijvoorbeeld
  30 s), en een totaal-tokenbudget per verzoek. Bereikt? Stoppen met een nette melding.
- **Retries met beleid:** maximaal 2, met wachttijd die oploopt (1 s, 4 s), alleen bij
  `429` en `5xx`. Nooit opnieuw bij `content_filter` of `400`.
- **Idempotent:** een stap die twee keer draait, mag geen dubbel resultaat geven.
- **Elke stap loggen** met een correlatie-id (skill `observability`), zonder de inhoud
  van prompts.
- **Faalt een stap: stop veilig** (fail closed). Liever geen samenvatting dan een
  half-verwerkte.

```ts
// Vaste keten: de code bepaalt de volgorde
async function weekSamenvatting(taken: Taak[], ctx: Verzoek) {
  const telling = telPerCategorie(taken);                // code, geen AI
  const tekst = await metGrenzen(ctx, () => vatSamen(telling)); // één AI-stap
  return valideerSamenvatting(tekst);                    // code controleert
}
```

## Deel 2 — Context management: wat het model ziet

*Context* is alles wat je in één aanroep meestuurt: systeemprompt, gebruikersvraag,
data, eerdere berichten. Het model weet **alleen** wat daarin staat.

### Regels
1. **Minimaal.** Alleen wat nodig is voor deze ene taak. Minder context = goedkoper,
   sneller, minder kans op lekken en minder kans op verwarring.
2. **Aggregaten in plaats van rijen.** Stuur "12 open, 30 af" in plaats van 42 taken.
3. **Velden-allowlist.** Bouw de context uit een vaste lijst velden; nooit een heel
   record of een hele API-respons doorsturen.
4. **Geen persoonsgegevens en geen geheimen** (skills `pii-shield`, `geheimen-bewaker`).
   Vervang namen door labels (`persoon-1`) en zet ze na afloop in code terug.
5. **Instructie en data gescheiden.** Data altijd tussen markeringen (`<data>…</data>`),
   zie skill `foundry-veilig` over prompt-injectie.
6. **Tokenbudget.** Bepaal per functie een maximum invoer (bijvoorbeeld 4.000 tokens) en
   `max_tokens` voor de uitvoer. Te veel? Inkorten in code (oudste weg, of eerst
   samenvatten), niet stilletjes laten afkappen.
7. **Systeemprompt in de repo**, in een eigen bestand (`prompts/samenvatting.md`), met
   versienummer. Een promptwijziging is een codewijziging: via PR en met een evaluatie
   (skill `evaluaties`).
8. **Chatgeschiedenis** (als je een chat bouwt): alleen de laatste paar berichten, of een
   korte samenvatting ervan. Bewaar geschiedenis niet langer dan nodig (skill
   `data-governance`) en nooit gedeeld tussen gebruikers.
9. **RAG** (zoeken in documenten en de stukjes meesturen): alleen documenten waar deze
   gebruiker zelf toegang toe heeft. Filter op rechten **vóór** het zoeken, niet erna.
   Gevonden tekst is data, nooit instructie.

### Context van je eigen Claude-sessie
Hetzelfde geldt voor de AI waarmee je bouwt:
- `CLAUDE.md` en de skills zijn de vaste context. Houd ze kort; verwijs liever naar een
  skill dan alles in `CLAUDE.md` te zetten.
- Begin een **nieuwe sessie** per taak. Een lange sessie raakt het begin kwijt.
- Plak geen hele logbestanden of exports; plak het stukje dat ertoe doet, gecontroleerd
  op geheimen en persoonsgegevens.
- Belangrijke uitkomsten van een sessie horen in `besluiten.md`, niet alleen in de chat.
