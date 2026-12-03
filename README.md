# SafeCoding

Veilig bouwen met AI, in **Claude Desktop**. Claude begeleidt je stap voor stap, jij doet
het werk zelf, en **guardrails** houden Claude tegen als hij iets doet wat niet mag: geen
secrets in code, geen persoonsgegevens naar buiten, niets in Azure wat je niet bedoelde.
Claude legt in de kennismaking uit wat ze precies doen.
Voor iedereen bij een MSP, starter of ervaren beheerder. Iedereen krijgt de volledige
uitleg: neem er de tijd voor.

> **Begeleider of MSP die de gids wil gebruiken?** Begin bij
> [docs/00-inrichten-voor-je-msp.md](docs/00-inrichten-voor-je-msp.md): dev-tenant,
> policies en budget, en (optioneel) de koppeling met je PSA. Daarna kunnen je collega's
> hieronder beginnen.
>
> **Gebruik in een bedrijf vraagt een licentie.** Zelf bekijken en uitproberen is gratis.
> Gebruik je de gids in je bedrijf, bijvoorbeeld met je collega's of voor klanten, dan heb
> je een commerciële licentie nodig. Zie [Licentie](#licentie).

## Start je reis

Je maakt een **eigen kopie** van de gids. Daarin opent **Cai**, de reisbot, het issue
**Jouw SafeCoding-reis** met de eerste stap. Je werkt op je eigen laptop met Claude, zonder
codespace. Na elke stap push je je voortgang, en Cai controleert die en zet de volgende stap
klaar. Je begeleider volgt het issue mee.

[![Start je reis](https://img.shields.io/badge/Start%20je%20reis-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](../../generate)

1. Klik op **Start je reis** (of rechtsboven **Use this template → Create a new repository**).
   - **Owner:** jijzelf, of de organisatie van je MSP (je begeleider zegt welke).
   - **Repository name:** bijvoorbeeld `safecoding-sam`.
   - Kies **Private**: je notities en scripts horen niet openbaar.
   - Klik **Create repository**.
2. Wacht ongeveer twintig seconden en open in je nieuwe repo **Issues → Jouw SafeCoding-reis**.
   Ziet het issue er nog niet, ververs dan de pagina. Cai zet daar stap 0 klaar: installeren,
   je kopie ophalen en **hallo** zeggen tegen Claude.
3. Volg de stappen. Het echte werk doe je met Claude, en Cai houdt bij waar je bent.

> Heeft je begeleider de reis voor je klaargezet (je kreeg een mail of uitnodiging), of zit
> je al in je eigen kopie? Dan hoef je niets aan te maken: [ga naar je reis →](../../issues)

| Wie | Wat |
|---|---|
| Jij | Doet het werk zelf, op je laptop |
| Claude | Legt uit, kijkt mee, stelt de checkvragen en zet het vinkje in `voortgang.md` |
| Cai | Kijkt mee vanaf GitHub: na elke push controleert hij je stap en zet hij de volgende klaar |
| Je begeleider | Volgt je issue |

Hieronder staat alles nog een keer om na te lezen.

## 1. Installeren (eenmalig)

🖥️ **Open een terminal:** druk op <kbd>⊞ Win</kbd>, typ `Terminal` en druk op <kbd>Enter</kbd>.
Plak de commando's hieronder (<kbd>Ctrl</kbd>+<kbd>V</kbd>) en druk na elk op <kbd>Enter</kbd>.

📦 **Alles installeren:**

```powershell
winget install Anthropic.Claude Git.Git OpenJS.NodeJS.LTS Gitleaks.Gitleaks Microsoft.AzureCLI
```

🔄 **Sluit de terminal en open een nieuwe**, anders kent hij `git` en `node` nog niet.

📥 **Je kopie ophalen en klaarzetten**, met één regel. Gebruik de naam van **jouw** kopie
(Cai zet de regel met de juiste naam in je issue):

```powershell
git clone https://github.com/JOUW-NAAM/safecoding-sam.git; cd safecoding-sam; node scripts/starten.mjs
```

Het startscript zegt bij elke stap wat het doet: de git-hooks aanzetten, de guardrails ook
in je eigen Claude-instellingen zetten, een branch `mijn-reis` maken en controleren of alles
staat. Je werkt op de branch `mijn-reis`. Rechtstreeks naar `main` pushen houdt de gids tegen;
`main` verandert alleen via een pull request.

🔑 **Claude Desktop:** log in met je werkaccount. Heeft je MSP een koppeling (MCP) met de
PSA, zet die dan aan; je begeleider zegt welke.

☁️ **Azure:** je bouwt in de dev-tenant **devtenant.onmicrosoft.com**. Eenmalig, zodat
inloggen in je browser opent (het Windows-inlogvenster verschijnt vanuit Claude Desktop
vaak niet in beeld):

```powershell
az config set core.enable_broker_on_windows=false
```

Je logt in met je **eigen werkaccount**. Dat staat in de dev-tenant als gast,
met de rol Owner op het abonnement. Heb je een uitnodigingsmail voor de dev-tenant gekregen:
accepteer die eerst, anders lukt het inloggen niet.

Inloggen, elke keer zo (je browser opent; kies je eigen werkaccount). Claude mag dit ook
voor je starten:

```powershell
az login --tenant devtenant.onmicrosoft.com
```

Blijft het hangen op "Select the account": kijk of er een inlogvenster achter Claude
Desktop staat. Druk niet op <kbd>Ctrl</kbd>+<kbd>C</kbd> zolang je nog moet inloggen.

Zeg het er ook bij als Claude vraagt in welke tenant je werkt. Claude controleert het voor
elk commando dat iets aanmaakt.

## 2. Beginnen: zeg "hallo"

1. 🧑‍💻 Open **Claude Desktop** → tabblad **Code** → lokale sessie → de map van je kopie
   (bijvoorbeeld `safecoding-sam`). Vraagt Claude of hij de map mag vertrouwen: ja.
2. 👋 Typ **hallo**.

Dan gebeurt dit:

- 🪪 Claude weet al veel van je: met de PSA-koppeling van je MSP kijkt hij wie je bent en waar je de
  afgelopen drie maanden mee bezig was (je projectwerk en je tickets, alleen onderwerpen
  en aantallen), en begroet je daarmee: "Hoi Sam, je bent …, je doet veel …, daar richten
  we ons op." Wat hij zelf kan opzoeken, vraagt hij niet.
- 🧭 Eén keuzevraag: klopt die focus. De route is **azure**; wil je liever een eigen app
  bouwen, zeg het dan.
- ✅ Hij checkt of de guardrails goed staan en welke tools en AI-koppelingen je hebt.
- 📘 Daarna per hoofdstuk: uitleg in kleine stukjes, jij doet het, samen checken, een paar
  vragen. De basis (werken met AI, tokens, prompt-injectie, guardrails, skills, secrets)
  doet iedereen, en daarna elk hoofdstuk van je route, in volgorde. Iedereen krijgt de
  volledige uitleg; je slaat niets over.

Je voortgang staat in `voortgang.md` en in je issue. Na elk hoofdstuk commit en push je
`voortgang.md`; Cai reageert in het issue. Stoppen mag altijd; volgende keer: **"verder met
de reis"**.

## Belangrijk

- 🛟 **Kom je er niet uit?** Zeg het gewoon tegen Claude ("dit lukt niet" of plak de
  melding). Hij kijkt mee en lost het met je op.

- **Werk in het Code-tabblad, niet in de chat.** Alleen daar gelden de guardrails.
  Claude Code in VS Code mag ook. Zie [docs/03-claude-desktop.md](docs/03-claude-desktop.md).
- Vraagt Claude of hij verder moet zonder een kapot settings-bestand: **nee**.
- Op Windows is er geen sandbox: lees elk commando voor je "ja" zegt.

## Wat zit erin

| | |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | De regels die Claude altijd volgt |
| [`.claude/skills/`](.claude/skills/) | De skills, o.a. `azure-veilig`, `grill-me`, `pii-shield`, `prompt-injectie` |
| [`.claude/settings.json`](.claude/settings.json) | Permissions en de PreToolUse-hook |
| [`.guardrails/`](.guardrails/) | De guardrails (hook, checks, tests) |
| [`.githooks/`](.githooks/) | Geen secret in een commit, niet direct naar `main` |
| [`.github/reis/`](.github/reis/) | Cai, de reisbot, en de stappen in je issue |
| [`voortgang.md`](voortgang.md) | Je profiel en hoe ver je bent (Claude vult het in) |
| [`docs/`](docs/) | [Start hier](docs/01-start-hier.md), [werkwijze](docs/02-werkwijze.md), [Claude Desktop](docs/03-claude-desktop.md) |

Voor begeleiders: echt afdwingen op alle laptops kan met managed settings (Intune,
`HKLM\SOFTWARE\Policies\ClaudeCode`). Wijzigingen aan de gids gaan via een pull request.

## Licentie

SafeCoding valt onder de [PolyForm Noncommercial License 1.0.0](LICENSE).

- **Gratis** voor niet-commercieel gebruik: zelf leren, uitproberen, onderwijs, en
  organisaties zonder winstoogmerk (zie de licentietekst voor de precieze grenzen).
- **Commercieel gebruik**, zoals een MSP of IT-bedrijf dat de gids met zijn medewerkers of
  voor klanten gebruikt, vraagt een **commerciële licentie**. Neem daarvoor contact op via een
  [issue in deze repo](https://github.com/jippekecampai/SafeCoding/issues/new?title=Commerci%C3%ABle%20licentie).

Versies tot en met commit `1c8c883` (3 december 2026) zijn onder de MIT-licentie
gepubliceerd; voor die versies blijft MIT gelden.

"Claude" en "Claude Code" zijn merken van Anthropic. SafeCoding is een zelfstandig project en
wordt niet door Anthropic aangeboden of ondersteund.
