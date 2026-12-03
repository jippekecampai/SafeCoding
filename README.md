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

## 1. Installeren (eenmalig)

🖥️ **Open een terminal:** druk op <kbd>⊞ Win</kbd>, typ `Terminal` en druk op <kbd>Enter</kbd>.
Plak de commando's hieronder (<kbd>Ctrl</kbd>+<kbd>V</kbd>) en druk na elk op <kbd>Enter</kbd>.

📦 **Alles installeren:**

```powershell
winget install Anthropic.Claude Git.Git OpenJS.NodeJS.LTS Gitleaks.Gitleaks Microsoft.AzureCLI
```

🔄 **Sluit de terminal en open een nieuwe**, anders kent hij `git` en `node` nog niet.

📥 **De gids ophalen** en de guardrails ook in je eigen Claude-instellingen zetten:

```powershell
git clone https://github.com/jippekecampai/SafeCoding.git
cd SafeCoding
node .guardrails/installeer.mjs --uitvoeren
```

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

1. 🧑‍💻 Open **Claude Desktop** → tabblad **Code** → lokale sessie → map `SafeCoding`.
   Vraagt Claude of hij de map mag vertrouwen: ja.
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

Je voortgang staat in `voortgang.md`. Stoppen mag altijd; volgende keer: **"verder met de
reis"**.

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
