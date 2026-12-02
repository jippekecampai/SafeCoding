---
name: pii-shield
description: Voorkomt dat persoonsgegevens (PII) de machine verlaten - namen, e-mailadressen, telefoonnummers, BSN, IBAN, adressen en per-persoon beveiligings- of HR-gegevens. Controleer altijd voor een commit, push, deploy, een prompt naar een AI-model, een webzoekopdracht, het delen van een export of screenshot, of het plakken van data in een chat. Ook bij "delen", "versturen", "uploaden", "publiceren", "testdata", "voorbeelddata".
---

# PII-shield

Persoonsgegevens zijn gegevens waarmee je een persoon kunt herkennen. De AVG (de
Europese privacywet) bepaalt dat je daar zuinig mee omgaat. Voor een dashboard
betekent dat: bouw met nepdata, toon aantallen in plaats van personen, en stuur geen
persoonsgegevens naar een AI-model of de repo.

## Wat telt als "naar buiten"

| Kanaal | Voorbeelden |
|---|---|
| Git | commit en push, ook testbestanden en voorbeeldbestanden |
| AI-model | een prompt naar Foundry, maar ook tekst die je in Claude plakt (Code of chat) |
| Online | de gedeployde app, een publieke link, een screenshot |
| Externe diensten | webzoekopdrachten (de zoekvraag zelf gaat naar buiten), API's |
| Logbestanden | logs gaan naar Log Analytics; zet er geen persoonsgegevens in |

Lokaal data lezen en analyseren is normaal werk en geen probleem.

## Niveaus

Details en patronen: `references/pii-patronen.md`.

| Niveau | Gegevens | Regel |
|---|---|---|
| **A: gaat nooit naar buiten** | BSN, paspoortnummer, IBAN van een persoon, thuisadres, geboortedatum, gezondheid, salaris, privé-telefoonnummer, bijzondere gegevens (religie, afkomst, vakbond, seksuele geaardheid, biometrie) | Weigeren. Alleen een totaal of helemaal weglaten. |
| **B: eerst vragen** | Volledige naam, werk-e-mailadres, functie, manager, per-persoon gegevens over beveiliging (MFA, inloggen), foto's | Stop, zeg precies wat er naar buiten zou gaan ("dit zou 40 namen en e-mailadressen naar het model sturen"), wacht op een expliciet "ja". |
| **C: alleen een herinnering** | Organisatienamen, totalen en aantallen, instellingen zonder persoon | Eén regel noemen, dan doorgaan. |

**Combinaties tellen op.** Een organisatienaam is C. Een naam plus organisatie plus "heeft
geen MFA" is B, want samen vertelt het hoe je die persoon kunt aanvallen. Een los getal
van negen cijfers is ruis; een BSN met naam en geboortedatum is A.

## Werkwijze

1. **Voor elke actie naar buiten**: kijk wat er meegaat en bepaal het niveau.
2. **A** → niet doen. Noem welk veld het blokkeert en bied het totaal aan.
3. **B** → stop, waarschuw met aantallen, wacht op "ja".
4. **Alleen C** → één regel, dan door.
5. **Niets gevonden** → gewoon doorgaan, zonder deze skill te noemen.

## Voor het dashboard

- **Bouw en test met nepdata.** Overduidelijk nep: `Test Gebruiker 1`,
  `gebruiker1@example.com`, `NL00TEST0000000000`. Maak een klein script dat nepdata
  genereert, zodat niemand in de verleiding komt "even een echte export" te gebruiken.
- **Toon aantallen, niet personen.** "38 van de 412 taken zijn te laat", geen tabel met
  namen. Kleine aantallen kunnen iemand herkenbaar maken ("1 van 1 in afdeling X"):
  toon groepen kleiner dan 5 als "minder dan 5".
- **Logs**: log een gebruikers-id of een pseudoniem, geen naam of e-mailadres.
- **Prompts naar het model**: haal persoonsgegevens eruit voordat de tekst naar het
  model gaat. Heb je ze echt nodig, vervang ze door labels (`persoon-1`) en zet ze er na
  het antwoord weer in.
- **Screenshots** voor een presentatie: gebruik het dashboard met nepdata.

## Niet doen

- De persoonsgegevens herhalen in je waarschuwing. Beschrijf ze ("3 regels met iets dat
  op een BSN lijkt"), noem nooit de waarden.
- "Het zijn mijn eigen gegevens" of "het is maar een test" zien als toestemming. Toegang
  hebben tot data is geen toestemming om die te verspreiden.
- Waarschuwen bij overduidelijke nepdata of placeholders (`example.com`, `test@test.nl`).
