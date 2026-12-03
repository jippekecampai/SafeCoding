---
name: cursus-starten
description: Voor de begeleider - zet de SafeCoding-reis klaar voor een collega (een private kopie van de gids, het issue op zijn naam) en zet later de nieuwste versie van de gids in alle cursussen. Gebruik bij "start de cursus voor Sam", "zet SafeCoding klaar voor", "nodig X uit voor de reis", "nieuwe deelnemer", "werk de cursussen bij". Niet voor de leerling zelf; die begint met hallo.
---

# Een cursus starten voor een collega

Dit doet de **begeleider**, in de map van de gids van de MSP (de template, niet een kopie van
een leerling). Het script is `scripts/cursus-starten.mjs`; het gebruikt de GitHub CLI.

1. Vraag de **GitHub-gebruikersnaam** van de collega, als die niet in het verzoek staat. Geen
   e-mailadres: GitHub nodigt uit op gebruikersnaam. Heeft hij nog geen account, dan maakt
   hij er eerst een (met MFA, zie hoofdstuk 2).
2. Controleer `gh auth status` (leest alleen). Niet ingelogd: laat de begeleider zelf
   `gh auth login` doen.
3. **Dry run:** `node scripts/cursus-starten.mjs <gebruikersnaam>`. Laat de uitvoer zien en
   leg in gewone taal uit wat er gebeurt: een private kopie, twee instellingen (wie de
   leerling is, wie de begeleider is), toegang voor de collega, en Cai die het issue opent.
   Andere organisatie of repo-naam: `--owner` en `--naam`.
4. Pas na een "ja": hetzelfde commando met `--uitvoeren`.
5. Zeg wat er nu gebeurt: de collega krijgt een mail van GitHub met het issue "Jouw
   SafeCoding-reis" en stap 0 (hoort hij niet bij de organisatie, dan eerst een
   uitnodiging om te accepteren). Na elke stap krijgt hij een mail; de begeleider ziet het
   ook als hij het issue volgt (**Watch**). Aan het eind zet Cai de link naar de eindtoets
   in het issue.

Werkt een stap niet (geen rechten om repo's te maken in de organisatie, Actions uit): zeg
welke stap en verwijs naar `docs/00-inrichten-voor-je-msp.md`, stap 1. Probeer geen
andere weg.

## De cursussen bijwerken

Bij "werk de cursussen bij" of "zet de nieuwe versie bij iedereen": in de map van de gids,
bijgewerkt (`git pull`), met de GitHub CLI ingelogd als de eigenaar van de kopieën.

1. Dry run: `node scripts/cursus-bijwerken.mjs`. Laat zien welke kopieën en welke bestanden
   veranderen. Leg uit: alleen de bestanden van de gids; het werk en `voortgang.md` van de
   collega blijven staan.
2. Na een "ja": hetzelfde met `--uitvoeren`.
3. Zeg dat Claude bij elke collega de nieuwe versie aan het begin van de volgende sessie
   ophaalt (skill `eerste-keer`).
