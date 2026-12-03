# 0. De gids inrichten voor je MSP

Voor de begeleider: de beheerder die SafeCoding voor zijn collega's klaarzet. Doe dit één
keer; daarna kunnen collega's de [README](../README.md) volgen en "hallo" zeggen.

SafeCoding is een gids voor Claude Code: Claude begeleidt een collega door veilig bouwen
in Azure, en **guardrails** (een hook, toestemmingsregels, git-hooks, GitHub-controles en
Azure Policy) dwingen de regels af. Alles is Nederlandstalig.

**In het kort** (ongeveer een uur, eenmalig):

| Stap | Wat | Waar |
|---|---|---|
| 1 | Een eigen kopie van de repo, als template | GitHub, en daarna op je laptop |
| 2 | Een dev-tenant met policies en budget | Azure |
| 3 | Je tenantnaam invullen met één script | Terminal, in de map van de repo |
| 4 | (optioneel) De koppeling met je PSA | `CLAUDE.md` |
| 5 | (aanrader) Afdwingen op alle laptops | Intune of de beheerinstellingen van Claude |
| 6 | De eindtoets publiceren | Claude (claude.ai of Claude Code) |
| 7 | Controleren | Terminal en Claude |

Nodig op je laptop: Git, Node.js, gitleaks, de Azure CLI en Claude Code (of Claude Desktop).
Zie [stap 1 van de README](../README.md#1-installeren-eenmalig).

## Licentie

Gebruik je SafeCoding in je bedrijf, dan heb je een commerciële licentie nodig; zie
[Licentie in de README](../README.md#licentie).

## 1. Een eigen kopie

Je collega's gebruiken straks **jullie eigen kopie**, niet deze repo. Zo bepaal jij wat er
in de gids en de guardrails verandert. Elke collega maakt daar weer een eigen kopie van,
en daarin houdt **Cai**, de reisbot, de voortgang bij in een issue (zoals de oefeningen
van GitHub Skills, maar dan op de laptop met Claude in plaats van in een codespace).

1. **Op GitHub:** klik rechtsboven op **Use this template → Create a new repository**.
   Kies als owner de organisatie van je MSP, noem hem `SafeCoding` en kies **Private**.
   Hieronder heet die organisatie `VelzArt`; gebruik je eigen naam. (Geen fork: een fork
   van een openbare repo kan niet private.)
2. **Maak er een template van:** in jullie kopie **Settings → General → Template
   repository** aanvinken. Daarmee krijgt hij de knop **Use this template**, en de
   workflow `reis` draait er zelf niet (Cai opent alleen issues in de kopieën van je
   collega's).
3. **Organisatie-instellingen** (Settings van de organisatie):
   - **Actions:** toegestaan voor private repo's, met de acties `actions/checkout` en
     `actions/setup-node` (meer gebruikt de gids niet).
   - **Repository creation:** collega's mogen private repo's maken. Laat ze hun kopie in
     de organisatie maken, niet in hun eigen account: dan zie jij als owner al hun issues
     (en kun je ze volgen met **Watch**).
4. **Op je laptop**, in een terminal (Windows: <kbd>⊞ Win</kbd>, typ `Terminal`,
   <kbd>Enter</kbd>):

   ```powershell
   git clone https://github.com/VelzArt/SafeCoding.git
   cd SafeCoding
   ```

   Alles hieronder doe je in deze map (`SafeCoding`), in dezelfde terminal.

## 2. Een dev-tenant om in te oefenen

Collega's bouwen nooit in de productietenant of bij een klant, maar in een aparte
**dev-tenant** zonder echte data.

1. Maak een dev-tenant met een abonnement (of gebruik er een die je al hebt).
2. Nodig je collega's uit als **gast** met hun werkaccount en geef ze **Owner** op het
   abonnement. Ze werken elk in een eigen resourcegroep; de gids laat ze dat in A2 zelf
   zien (least privilege).
3. Zet de policies op het **abonnement** (een Owner van een resourcegroep kan een policy op
   het abonnement niet weghalen). Eerst een dry run, dan echt:

   ```powershell
   ./azure/policies/toewijzen.ps1 -Abonnement "Azure subscription 1"
   ./azure/policies/toewijzen.ps1 -Abonnement "Azure subscription 1" -Uitvoeren
   ```

   De policies: alleen EU-regio's, geen dure resourcetypen, kleine VM's, AI zonder
   sleutels, Container Apps alleen HTTPS en in een VNet, storage niet publiek. Zie
   [`azure/README.md`](../azure/README.md).
4. Zet per resourcegroep een **budget** (de gids gaat uit van €50 per maand, met een mail
   bij 50% en 80%).

## 3. Je tenantnaam invullen

In de gids staat overal de voorbeeldnaam `devtenant.onmicrosoft.com`. Een script zet daar
de naam van jouw dev-tenant neer, zodat elk commando kant-en-klaar te plakken is.

**Waar vind je de naam?** Azure-portal → **Microsoft Entra ID** → **Overzicht** →
*Primair domein*. Het eindigt op `.onmicrosoft.com`, bijvoorbeeld
`velzartdev.onmicrosoft.com`.

**Waar doe je het?** In de terminal, in de map `SafeCoding` uit stap 1.

1. Eerst kijken wat er zou veranderen (dry run; er verandert nog niets):

   ```powershell
   node scripts/tenant-instellen.mjs velzartdev.onmicrosoft.com
   ```

   Je ziet de lijst met bestanden en hoe vaak de naam erin staat.
2. Klopt het? Dan echt:

   ```powershell
   node scripts/tenant-instellen.mjs velzartdev.onmicrosoft.com --uitvoeren
   ```

3. Open `CLAUDE.md` in een editor (bijvoorbeeld VS Code: `code CLAUDE.md`) en vul de
   sectie **"Jouw MSP"** aan. De dev-tenant staat er al in; vul bij **PSA-MCP** "geen" in of
   de naam van je koppeling (stap 4). Doe dit zelf: Claude mag `CLAUDE.md` niet wijzigen,
   dat houden de guardrails tegen.
4. Opslaan in jullie kopie. Rechtstreeks naar `main` pushen houdt de git-hook van de gids
   tegen, dus via een branch en een pull request:

   ```powershell
   git switch -c tenant-instellen
   git commit -am "Dev-tenant ingevuld"
   git push -u origin tenant-instellen
   ```

   Open daarna op GitHub de pull request en merge hem. De controles in GitHub moeten groen
   zijn.

**Een collega laten beginnen.** Zeg in Claude, in de map van jullie gids: "start de cursus
voor sam-jansen" (de GitHub-gebruikersnaam). Claude draait `scripts/cursus-starten.mjs`:
eerst een dry run, na jouw "ja" echt. Dan gebeurt dit:

1. Er komt een private kopie `safecoding-sam-jansen` in jullie organisatie.
2. Sam krijgt toegang. Hoort hij niet bij de organisatie, dan krijgt hij eerst een
   uitnodigingsmail van GitHub.
3. Cai opent het issue **Jouw SafeCoding-reis** op naam van Sam. Sam krijgt een mail met
   stap 0: installeren, één regel plakken die alles klaarzet, en "hallo" tegen Claude.
4. Daarna gaat alles via Claude. Na elke stap krijgt Sam een mail van Cai; jij ook, als je
   het issue volgt (**Watch**). Aan het eind staat de link naar de eindtoets in het issue,
   en jij ziet de uitslag.

Dit kan alleen als jij een GitHub CLI hebt die is ingelogd (`gh auth login`) en repo's mag
maken in de organisatie. Een collega kan ook zelf beginnen met **Start je reis** in de
README; dan staat het issue op zijn eigen naam en krijgt hij net zo goed de mails.

**De cursussen bijwerken.** Verbeter je jullie gids (via een pull request), zeg dan in Claude,
in de map van jullie gids: "werk de cursussen bij". Claude draait
`scripts/cursus-bijwerken.mjs`: eerst een dry run met elke kopie en wat er verandert, na jouw
"ja" echt. Alleen de bestanden van de gids gaan mee (regels, skills, guardrails, Cai, de
lessen); het werk en de voortgang van je collega's blijven staan. Bij de collega ziet Claude
de nieuwe versie aan het begin van de volgende sessie en haalt hem op na een "ja".

## 4. Optioneel: de koppeling met je PSA

Heeft je MSP een MCP-server op de PSA (Autotask, HaloPSA, ConnectWise) of op een eigen
overzichtssysteem, dan begint de gids persoonlijker: "Hoi Sam, je bent engineer, de
afgelopen drie maanden deed je vooral onboarding en M365-configuratie, daar richten we ons
op." Zonder koppeling vraagt de gids die dingen gewoon.

De gids gebruikt van zo'n server alleen:

| Wat | Waarvoor |
|---|---|
| Wie ben ik (voornaam, functie) | De begroeting |
| Tickets van de laatste 90 dagen, geteld per onderwerp | De focus van de reis |
| Open projecttaken en geboekte projecturen | Projectwerk telt minstens zo zwaar als tickets |

Eisen aan zo'n server, omdat alles in het antwoord naar de AI-leverancier gaat:

- De medewerker komt uit de login, nooit uit de invoer van de tool.
- Alleen lezen voor deze gids.
- Tellingen en onderwerpen in plaats van ruwe lijsten; de gids zet nooit klantnamen,
  ticketnummers of titels in zijn antwoord of in `voortgang.md`.

Zet de naam van de server en de tools in "Jouw MSP" in `CLAUDE.md`. Collega's zetten de
koppeling aan in Claude Desktop.

## 5. Afdwingen op alle laptops (aanrader)

De guardrails staan in de repo en worden met `node .guardrails/installeer.mjs --uitvoeren`
ook in de eigen Claude-instellingen van de collega gezet. Echt afdwingen, zodat niemand
ze kan uitzetten, kan met **managed settings** van Claude Code (bijvoorbeeld via Intune,
`HKLM\SOFTWARE\Policies\ClaudeCode`).

## GitHub

De workflow [`veiligheid`](../.github/workflows/veiligheid.yml) controleert bij elke pull
request of de guardrails er staan en slagen, scant op geheimen en draait de tests. De job
`uitrollen` (alleen voor de route dashboard) doet niets tot je de variabele `UITROLLEN` en
de Azure-gegevens (OIDC) instelt; zie de commentaarregels in de workflow.

De workflow [`reis`](../.github/workflows/reis.yml) is **Cai**, de reisbot. In een kopie
van een collega opent hij bij de eerste push het issue "Jouw SafeCoding-reis" en zet hij
na elke push de uitkomst en de volgende stap erin. Hij leest alleen de code en schrijft
alleen in issues, met het tijdelijke token van de workflow. De kaarten staan in
[`.github/reis/stappen.md`](../.github/reis/stappen.md); pas je de route aan, pas die dan
ook aan.

## 6. De eindtoets publiceren

Aan het eind van de route doen je collega's een eindtoets: een spel in acht levels, met drie
open vragen die Claude beoordeelt, in het Nederlands of het Engels (de taal volgt de browser;
rechtsboven wissel je). De toets onthoudt waar iemand was: stoppen en later verdergaan kan. Jij ziet wie geslaagd is en wat ze antwoordden. Dat
werkt alleen met **jullie eigen kopie**, in jullie eigen Claude-organisatie.

1. Vraag Claude (in Claude Code, in de map `SafeCoding`, of in claude.ai met het bestand
   erbij):

   > Publiceer toets/eindtoets.html als artifact, met de capabilities uit
   > toets/capabilities.json.

2. Open het artifact, kies **Share** en deel het met je organisatie als **Contributor**
   (dan kunnen collega's hun uitslag opslaan). Alleen jij en de editors zien de knop
   **Uitslagen**.
3. Zet de link in `CLAUDE.md`, sectie "Jouw MSP", bij **Eindtoets**, en sla het op zoals in
   stap 3 (branch en pull request). De gids geeft de link pas aan het eind van de route.

## 7. Controleren

In de terminal, in de map `SafeCoding`:

```powershell
node .guardrails/controleer.mjs
```

Dat moet eindigen met "De guardrails staan."

Daarna als collega: klik in jullie gids op **Use this template**, maak een test-kopie
(private, in de organisatie) en kijk of Cai binnen een minuut het issue **Jouw
SafeCoding-reis** opent met stap 0. Clone de test-kopie, open de map in Claude Code of het
Code-tabblad van Claude Desktop en zeg **hallo**. Krijg je de kennismaking, dan staat
alles. Gooi de test-kopie daarna weg.
