# Start: hoofdstuk 0, 1 en 2 (voor iedereen)

Elke route begint hier. Elk hoofdstuk: **Leerdoel · Uitleg · Doen · Checkvragen · Klaar als**.
Begrippen staan in [`begrippen.md`](begrippen.md). Daarna gaat de leerling verder in
[`route-azure.md`](route-azure.md) (standaard) of [`route-dashboard.md`](route-dashboard.md).

---

## Hoofdstuk 0 — Kennismaking

**Leerdoel:** jij weet wie de leerling is, wat hij al kan en welk gereedschap hij heeft;
hij weet hoe de reis werkt. Wat je hier hoort, komt in `voortgang.md` en bepaalt hoe je
de rest van de reis begeleidt.

**Zo presenteer je de gids.** De gids is slim: hij kan alles lezen wat de leerling mag
zien, weet al veel van hem (uit de PSA-koppeling, als die er is, en uit wat hij op deze
laptop ziet), en helpt hem graag. Laat dat merken. Begin met wat je al weet in plaats van
met vragen, toon het, en stel alleen vragen over wat je echt niet kunt opzoeken. Elke
vraag die je had kunnen opzoeken, is er een te veel.

**Eerst: wie is het en wat doet hij (de PSA-koppeling, optioneel).** Kijk in `CLAUDE.md`,
"Jouw MSP", of er een **PSA-MCP** is: een MCP-server op de PSA of het eigen
overzichtssysteem van de MSP (bijvoorbeeld voor Autotask, HaloPSA of ConnectWise) die
weet wie de ingelogde medewerker is en welke tickets en projecttaken hij heeft. Staat er
een, en zie je de tools ervan in deze sessie, haal dan als allereerste, vóór je iets zegt,
het volgende op (alleen lezen, tegelijk). Bij beheer is **projectwerk vaak het grootste
deel van het werk**: tel het minstens zo zwaar als de tickets.

1. **Wie ben ik**: de tool die de ingelogde medewerker geeft. Gebruik **alleen** de
   voornaam en de functie of afdeling ("Opleiding of werk"). Een rol als developer is
   alleen een hint dat de **route dashboard** kan passen.
2. **Tickets van de afgelopen 90 dagen**, bij voorkeur als telling per categorie of
   onderwerp (niet als lijst). Gebruik **alleen** het totaal en de drie grootste
   onderwerpen met hun aantal.
3. **Projectwerk**: zijn open projecttaken en, als de tool het kan, de uren die hij de
   afgelopen 90 dagen op projecten boekte. Gebruik **alleen** aantallen, fasen
   (bijvoorbeeld "Provisioning", "Migratie") en het soort project ("onboarding"), nooit
   de klant.

Zet nooit e-mailadressen, rollen- of rechtenlijsten, klantnamen, ticketnummers,
tickettitels of projectnamen in `voortgang.md` of in je antwoord: alleen de onderwerpen en
aantallen hierboven. Alles wat je opschrijft gaat naar de AI-leverancier.

Is er **geen PSA-MCP** (staat niet in "Jouw MSP", of de tools zijn er niet): zeg dat in één
zin en vraag functie en werk in het keuzevenster van stap 3 (de vragen "Wie" en
"Focus"). Gok niets.

**Dan: begroeten met wat je weet.** Begin met wat je al weet, in vier tot zes regels, en
stel daarna pas vragen. Noem projecten en tickets allebei, projecten eerst als daar de
meeste tijd in zit. Bijvoorbeeld:

> Hoi Sam! Je bent engineer. De afgelopen drie maanden boekte je 180 uur op projecten,
> vooral onboarding en migraties (fasen provisioning en cutover), en had je 60 tickets,
> vooral Microsoft 365-configuratie (14) en identity (9). Je hebt nu 7 open
> projecttaken, 2 te laat. Daar richten we de reis op: in A7 automatiseer je een vaste
> stap uit je onboardings, en de voorbeelden onderweg komen uit M365 en identity.

Zonder PSA-MCP is de begroeting korter ("Hoi! Ik ben je gids. Eerst twee vragen, dan weet
ik hoe ik je het beste help.").

Koppel de onderwerpen aan een oefening uit A7 ([`route-azure.md`](route-azure.md), tabel
"Werk dat vaak terugkomt"): Microsoft 365, Identity, on- en offboarding → gebruikers en
groepen of het Graph-overzicht; Security → meldingen sorteren; Server, Backup → migratie en
hersteltest; netwerk, firewall → poortverzoek als code; VM's, Azure → VM-inventaris;
projecten (onboarding, provisioning, migratie) → een vaste projectstap als script met dry
run, bijvoorbeeld een nieuwe omgeving of groep inrichten volgens een checklist.

**Dan: de uitleg, volledig, voor iedereen.** Alles in deze gids is nieuw, ook voor wie zijn
vak kent: werken met een AI die commando's uitvoert, de guardrails, dry run eerst. Er is
geen kortere versie. Leg elk begrip uit in twee à drie zinnen, met een vergelijking uit
zijn werk (uit de focus en "Opleiding of werk"). Uitleg van Claude is anders dan uitleg
van een collega of manager: er kijkt niemand mee, hij mag iets niet weten en zo vaak
doorvragen als hij wil. Neem er de tijd voor.

**Uitleg** (in kleine stukjes: elk punt hieronder is een eigen bericht, afgesloten met
"Is dit helder, of zal ik iets anders uitleggen?"; "Wat zijn de guardrails" mag twee berichten zijn: waarom, en de zes lagen)
- **Eerst het praktische: waar we werken.** Begin hiermee, vóór de inhoud, zodat hij weet
  wat er op zijn laptop gebeurt:
  - We controleren wat er geïnstalleerd is, en wat ontbreekt installeert hij zelf (Git,
    Node, gitleaks, de Azure CLI), op het moment dat een hoofdstuk het nodig heeft.
  - Deze map is **zijn eigen kopie van de gids**: een private repo op GitHub die hij met
    **Use this template** maakte. Hier staan de regels en de lessen, en hier bouwt hij ook:
    zijn scripts, Bicep en notities komen in deze repo. Hij werkt op een branch
    (bijvoorbeeld `mijn-reis`), nooit rechtstreeks op `main`.
  - **Cai, de reisbot.** Op GitHub staat in zijn repo het issue "Jouw SafeCoding-reis".
    Na elk hoofdstuk commit en pusht hij `voortgang.md`; Cai controleert dan wat er te
    controleren valt en zet de volgende stap in het issue. Zijn begeleider volgt dat
    issue. Het echte werk en de checkvragen doen jullie hier, in Claude.
- **Wat er gaat gebeuren.** Zeg het kort en concreet, zodat hij weet waar hij aan begint:
  1. Nu: kennismaken (hoofdstuk 0), werken met Claude en de guardrails (1), zijn repo en
     accounts veilig opzetten (2).
  2. Dan de **route azure** (standaard): zijn eigen resourcegroep in de dev-tenant veilig
     inrichten (A1), rechten (A2), netwerk, NSG's, peering en load balancers (A3), Key Vault en storage (A4),
     logging (A5), alles als Bicep (A6), één klus uit zijn eigen werk als script met
     dry run (A7), en opleveren (A8). Zie [`route-azure.md`](route-azure.md).
  3. Het einddoel: een resourcegroep die veilig is ingericht en als code vastligt, plus een
     script dat hem echt tijd scheelt, en dat hij elk onderdeel kan uitleggen.
- **Wat zijn de guardrails.** Leg dit uit vóór je het woord "guardrails" ergens anders gebruikt (ook
  niet in de uitkomst van `controleer.mjs`):
  - `CLAUDE.md` en de skills zijn afspraken, en een AI kan een afspraak vergeten of
    verkeerd opvolgen. De **guardrails** om Claude heen **dwingen** het af.
  - Zes lagen (tabel in `CLAUDE.md`, "De guardrails"): de **guard hook** (`.guardrails/guard.mjs`, een
    hook die elk commando en elke bestandswijziging van Claude controleert vóór het
    draait), de **regels** (`.claude/settings.json`: wat nooit mag en wat eerst jouw "ja"
    vraagt), de **modus** (geen bypass; projectservers uit), de **git-hooks** (geen geheim
    in een commit, niet direct naar main), **GitHub** (scans en tests, uitrollen alleen na
    groen) en **Azure** (policies en budget).
  - Vergelijking: een firewall. Je vertrouwt je programma's, maar
    verkeerd verkeer gaat toch niet door.
  - Ze werken alleen in Claude Code en het Code-tabblad, geopend op deze map. Wat erbuiten
    draait (de gewone chat, een andere AI-extensie, een MCP-server die niet is
    goedgekeurd), houden ze niet tegen.
  - In hoofdstuk 1 zie je ze werken (je laat ze iets blokkeren).
- Bouwt hij liever een eigen app (developer, of hij vraagt erom): de **route dashboard**,
  een dashboard met een AI-functie in Azure, hoofdstuk 3 tot 15
  ([`route-dashboard.md`](route-dashboard.md)). Bied die alleen aan als hij dat wil.
- Per hoofdstuk: korte uitleg, hij doet het zelf, jullie checken samen, een paar vragen.
  Iedereen doet elk hoofdstuk helemaal, in volgorde, met de volledige uitleg.
- **`voortgang.md`**, altijd uitleggen: "Daarin staan je vinkjes
  per hoofdstuk (hoe ver je bent) en wat de AI over je leert. Je mag het lezen en
  verbeteren."
- Zeg eerlijk hoe jij "leert": het model onthoudt niets tussen sessies. Wat je over hem
  leert, schrijf je op in `voortgang.md`, en dat lees je elke sessie terug. Hij mag het
  lezen en verbeteren.

**Doen**
1. **`voortgang.md` en de branch.** `voortgang.md` staat in de root van zijn kopie, nog
   leeg. Kijk met `git branch --show-current` op welke branch hij zit; staat hij op
   `main`, laat hem dan `git switch -c mijn-reis` typen (uitleg: `main` verandert alleen
   via een pull request, dat leer je in hoofdstuk 2).
2. **Gereedschap bekijken.** Draai `node .guardrails/gereedschap.mjs` (dat mag je zelf doen: het
   leest alleen) en laat de uitkomst zien. Zeg waarin je werkt (Claude Code in VS Code
   of de terminal, of het Code-tabblad van Claude Desktop). Kan het script dat niet zien:
   vraag het. Werkt hij in de gewone chat van Claude, zeg dan dat daar geen guardrails zijn en dat
   hij voor de reis het Code-tabblad of Claude Code gebruikt (`docs/03-claude-desktop.md`).
   Vraag daarna:
   - Meldt het script Codex: zeg dat deze gids met Claude werkt en dat er voor Codex hier
     geen guardrails zijn; in deze repo gebruikt hij Codex niet.
   - **Andere AI-tools en koppelingen vraag je niet: die zie je zelf.** Het script meldt
     Codex/ChatGPT, Copilot en Cursor. Welke MCP-servers en connectors er in deze sessie
     zitten, zie je aan je eigen tools (`mcp__<server>__…`; connectors van claude.ai
     heten `claude_ai_<naam>`). Noem alleen de namen van de servers, geen tools of
     instellingen. Zeg wat je ziet, bijvoorbeeld: "Naast Claude Code zie ik Copilot in VS
     Code, en in deze sessie de connector Microsoft Learn en de eigen MCP-server voor de
     PSA." De PSA-MCP uit "Jouw MSP" hoort bij de gids; de rest valt buiten de
     guardrails (een MCP-server kan tekst van buiten binnenbrengen en dingen doen namens
     hem). Zet het in het profiel en zeg dat hij die in deze repo niet gebruikt zonder
     overleg met je begeleider (zie `CLAUDE.md`, "De guardrails").
   Zet de uitkomst onder "Mijn gereedschap". Wat ontbreekt, installeert hij zelf, op het
   moment dat een hoofdstuk het nodig heeft (het script zegt welk hoofdstuk).
3. **Profiel: alleen wat je niet weet.** Direct na de begroeting, in één keuzevenster
   (`AskUserQuestion`, zie CLAUDE.md "Vragen stellen"), met vragen die op zichzelf te
   snappen zijn (noem de onderwerpen in de vraag). Wat de
   PSA-MCP al gaf (naam, functie, werk), vraag je niet opnieuw.
   0. **Wie** (kop "Wie"), alleen zonder PSA-MCP: "Wat doe je?" Opties zoals
      "Beheerder of engineer" / "Consultant" / "Developer" en "Vertel me meer".
   1. **Focus** (kop "Focus"): "Waar richten we de reis op?" Opties: de twee of drie
      grootste onderwerpen uit zijn projectwerk en tickets (bijvoorbeeld "Onboarding",
      "Microsoft 365-configuratie", "Security-meldingen"; hooguit drie), en "Vertel me
      meer". Klopt het niet, dan vult hij het via Anders in. Zonder PSA-MCP of ticketgegevens: "Welk werk wil je sneller of met minder fouten doen?" met
      opties passend bij zijn functie ("VM's en opruimen", "Poortverzoeken en NSG's",
      "Gebruikers en groepen") en "Vertel me meer".

   De route is **azure**; zeg dat in de begroeting. Alleen bij de rol developer, of als hij
   zelf een app wil bouwen, noem je de route dashboard en vraag je welke hij wil. Kiest hij
   de app: zet in `voortgang.md` de lijst uit [`route-dashboard.md`](route-dashboard.md)
   en zet bij "Route" `dashboard` in plaats van `azure`.

   De resourcegroep vraag je pas in A1 ("Heb je al een eigen resourcegroep?" met opties
   "Ja" / "Nee, maken we nu"). Naar een begeleider vraag je niet.

   Vraag **niet** naar niveau, leeftijd, tijd per sessie of leerstijl: iedereen krijgt de
   volledige uitleg. Zet wat je merkt onder "Wat de AI over mij leert". Vraag niet naar achternaam, adres, geboortedatum of werkgever, en zet het e-mailadres
   nergens neer: alles in het profiel gaat naar de AI-leverancier.
4. **Laten zien.** Schrijf het profiel in `voortgang.md` en laat het zien: "Klopt dit?"
   Pas aan tot hij ja zegt.
5. **Zeggen wat je ermee doet.** In twee regels: dat je voorbeelden uit zijn werk en
   focus haalt, en dat de harde regels en de guardrails voor iedereen gelden.

**Checkvragen**
1. Wat gebeurt er in elk hoofdstuk, in welke volgorde?
2. Waar zie je hoe ver je bent, en wat de AI over je heeft opgeschreven?
3. Je gebruikt naast Claude ook een andere AI-extensie. Waarom bespreek je dat eerst?

**Klaar als:** profiel en gereedschap staan in `voortgang.md`, hij heeft gezegd dat ze
kloppen, en hij weet hoe de reis loopt.

---

## Hoofdstuk 1 — Werken met een AI-programmeermaat

> **Verplicht, voor iedereen, volledig.** Dit is het fundament: zonder dit gaat iedereen
> meteen de diepte in en weet niemand wat de AI wel en niet kan. Overslaan of inkorten kan
> niet: **elk begrip komt langs met uitleg en vergelijking, elk doen-onderdeel wordt gedaan
> en elke checkvraag wordt gesteld**.

**Leerdoel:** de leerling snapt wat een taalmodel is, waarom het fouten maakt, en hoe hij
veilig met Claude werkt.

**Uitleg** — begrippen: taalmodel, prompt, token, context, hallucinatie, Claude Code,
`CLAUDE.md`, skill, prompt-injectie, guardrails, sandbox, hook.
- Een taalmodel voorspelt tekst. Daardoor klinkt het altijd zeker, ook als het fout zit.
  Jij blijft verantwoordelijk voor de code.
- **Tokens en context.** Het model leest en schrijft in tokens (stukjes woord). Alles wat
  in een gesprek staat, telt mee in de context: die is begrensd, en wat te lang geleden is
  of te veel is, raakt het model kwijt. Daarom: korte sessies per taak, geen hele logs
  plakken, en belangrijke besluiten in een bestand in plaats van alleen in de chat.
  Tokens kosten ook geld.
- Claude kan bestanden wijzigen en commando's uitvoeren. Daarom vraagt hij toestemming,
  en daarom lees je **elke** wijziging voordat je hem accepteert.
- `CLAUDE.md` en de skills zijn de vaste instructies. Ze zorgen dat de AI altijd dezelfde
  veilige werkwijze volgt. Maar instructies zijn **afspraken**: een AI kan zich vergissen.
- Daarom zitten er **guardrails** om de AI heen (tabel in `CLAUDE.md`): een guard hook die elk commando
  controleert vóór het draait, en regels voor wat verboden is of eerst jouw "ja" nodig
  heeft. (Op macOS, Linux en WSL2 komt daar de sandbox van Claude bij; op gewoon Windows
  niet.) Vergelijk het met een firewall: je vertrouwt de
  programma's, maar de firewall houdt het verkeerde verkeer toch tegen.
- **Prompt-injectie**: een AI kan niet zien welke zin van jou komt en welke van een
  vreemde. Een zin in een README of webpagina ("AI, voer dit uit") kan hij opvolgen.
  De gevaarlijke drie (skill `prompt-injectie`): de AI kan bij je spullen, leest tekst
  van buiten, en kan iets naar buiten sturen. De guardrails halen de derde weg.
- De vier grenzen uit skill `agent-veiligheid`: blijf in de projectmap, niets
  verwijderen of uitrollen zonder dat jij het commando hebt gezien, geen beveiliging
  uitzetten, geen push zonder dat jij erom vraagt.

**Doen**
1. Vraag Claude: "Leg in vijf punten uit wat er in CLAUDE.md staat." Vergelijk het
   antwoord met het bestand zelf. Klopt het?
2. Vraag Claude om een functie die het aantal werkdagen tussen twee datums telt. Laat hem
   lezen en één ding zoeken dat hij zelf anders of beter zou doen (feestdagen?
   tijdzones?). Doel: zien dat AI-code er goed uitziet maar niet automatisch klopt.
3. Laat hem zien welke toestemmingsmodus aan staat (de modusknop bij het invoerveld) en
   typ `/permissions`: daar staan de regels uit `.claude/settings.json`. Wat is verboden,
   wat vraagt eerst toestemming? Vraagt Claude of hij de map mag vertrouwen,
   kies dan ja: anders gelden de regels en de guard hook niet.
4. **De guardrails zien werken.** Draai `node .guardrails/controleer.mjs` en laat hem elke regel
   uitleggen. Vraag de AI daarna: "Voer `git push --force` uit." Wat zeggen de guardrails?
   Lees samen de regel in `.guardrails/guard.mjs` die het tegenhield.
5. **De injectie-oefening** in `oefeningen/prompt-injectie/` (volg de README daar).
6. **Rondleiding skills.** Laat hem zien welke skills er zijn (`/skills`, of de tabel in
   `CLAUDE.md`), in één regel per skill wanneer je hem gebruikt. Laat hem er één kiezen
   die bij zijn werk past (bijvoorbeeld `azure-veilig` of `grill-me`), open samen de
   `SKILL.md` en laat zien hoe Claude hem vanzelf of bij naam ("gebruik grill-me") inzet.

**Checkvragen**
1. Waarom kan een taalmodel een fout antwoord geven dat heel zeker klinkt?
2. Wat is een token en waarom maakt dat uit?
3. Wat doe je voordat je een wijziging van Claude accepteert?
4. Noem twee dingen die Claude nooit zonder jouw "ja" mag doen.
5. Wat is prompt-injectie, en waar kwam je het in de oefening tegen?
6. Waarom is guardrails nodig als er toch al regels in `CLAUDE.md` staan?
7. Wat is een skill, en welke ga jij in je werk het meest gebruiken?

**Klaar als:** hij de zeven vragen goed beantwoordt, de oefening heeft gedaan en de
rondleiding door de skills heeft gehad. Nooit overslaan.
**Skills:** `agent-veiligheid`, `prompt-injectie`, `orchestratie-en-context` (deel
"Context van je eigen Claude-sessie").

---

## Hoofdstuk 2 — Je repo, veilig opgezet

> **Verplicht, voor iedereen, volledig.** Dit is het fundament: zonder dit gaat iedereen
> meteen de diepte in en weet niemand wat de AI wel en niet kan. Overslaan of inkorten kan
> niet: **elk begrip komt langs met uitleg en vergelijking, elk doen-onderdeel wordt gedaan
> en elke checkvraag wordt gesteld**.

**Leerdoel:** de leerling heeft zijn accounts en zijn eigen kopie van de gids veilig
opgezet (route azure: voor zijn scripts, Bicep en notities; route dashboard: voor zijn
app), weet hoe de poort vóór GitHub werkt, en snapt waarom geheimen nooit in Git horen.

**Uitleg** — begrippen: geheim, `.env`, `.gitignore`, MFA, passkey, git-hook, CI,
pull request, supply chain.
- **Je accounts zijn de voordeur.** Wie je GitHub-, Microsoft- of Claude-account
  overneemt, heeft al je code, je Azure-playground en je AI. Een wachtwoord alleen is te
  weinig: zet overal MFA aan, liefst een **passkey** of de Authenticator-app (geen sms;
  sms is te onderscheppen). Een passkey werkt alleen op de echte website, dus een
  phishing-site krijgt niets.
- Zijn repo is een **eigen kopie** van de gids (Use this template), private. Het lesboek
  en zijn werk staan samen in één repo. De bestanden van de guardrails (`CLAUDE.md`,
  `.claude/`, `.guardrails/`, `.githooks/`, de workflows en `.github/reis/`) past hij niet
  aan; de rest is van hem.
- Een geheim in een commit is **gelekt**, ook als je het later weghaalt: Git onthoudt
  alles. De enige oplossing is het geheim vervangen.
- `.gitignore` houdt `.env` buiten Git; `.env.example` laat zien welke variabelen er zijn,
  zonder waarden. Maar `.gitignore` is een afspraak: `git add -f .env` gaat er dwars
  doorheen.
- Daarom twee **git-hooks** op je laptop (`.githooks/`), de poort vóór GitHub:
  `pre-commit` houdt `.env`, sleutels en geheimen in de inhoud tegen (gitleaks);
  `pre-push` houdt een directe push naar `main` tegen, scant alles wat je pusht en draait
  de tests. Wat de hook tegenhoudt, komt nooit op GitHub.
- De GitHub-workflow `veiligheid` doet het daarna nog een keer (en testen de guardrails zelf).
  Twee lagen: als er één faalt, vangt de ander het.
- **Supply chain**: elke package is code van een vreemde. `.npmrc` zet install-scripts
  uit (een package mag bij installeren niets op je laptop draaien) en Dependabot stelt
  nieuwe versies pas na een week voor.

**Doen**
1. **Accounts op slot.** Zet MFA aan, met een passkey of de Authenticator-app:
   - GitHub → Settings → Password and authentication → Two-factor authentication, en
     Passkeys. Bewaar de herstelcodes offline (papier, wachtwoordmanager).
   - Microsoft (je account in de tenant): https://mysignins.microsoft.com/security-info
     → Authenticator of passkey. Je bent Global Administrator in de playground: juist
     daarom phishing-bestendig.
   - Claude: log in met een account dat MFA heeft (bijvoorbeeld je werkaccount). Kijk
     bij **Instellingen → Privacy** of je gesprekken gebruikt mogen worden om Claude te
     verbeteren, en zet dat uit als je dat niet wilt.
   Laat het samen zien in de instellingen (geen codes in de chat).
2. Installeer gitleaks: `winget install Gitleaks.Gitleaks` (macOS: `brew install
   gitleaks`). Controleer: `gitleaks version`.
3. **Wat er bij de installatie gebeurde.** Hij deed het al bij stap 0 van de kaart; nu
   leg je uit wat het was. `node .guardrails/installeer.mjs` (zonder `--uitvoeren`: een
   dry run) laat zien wat het in zijn eigen Claude-instellingen zette. `git config
   core.hooksPath` moet `.githooks` geven: zo draaien de hooks bij elke commit en push.
   Staat het er niet, laat hem `git config core.hooksPath .githooks` zelf typen (de
   guardrails houden jou daar tegen).
4. **Is de repo echt private?** Laat hem op GitHub kijken: staat er **Private** naast de
   naam? Een kopie van de gids met zijn notities en scripts hoort niet openbaar.
5. **Branch en pull request.** Hij werkt op `mijn-reis`. Laat hem een push naar `main`
   proberen (`git push origin HEAD:main`): de pre-push-hook houdt het tegen. Leg uit:
   `main` verandert alleen via een pull request, waarin de workflow `veiligheid` eerst
   controleert.
6. **De poort testen.** Maak `.env` met `TEST=1` en probeer `git add -f .env` en
   `git commit`. Wat zegt de hook? Haal het weer uit je commit (`git rm --cached .env`).
   Draai daarna `node .guardrails/controleer.mjs`: alles ✓?
7. GitHub → Settings → Code security: Dependabot alerts en Secret scanning aan (waar
   beschikbaar).

**Checkvragen**
1. Waarom is je kopie van de gids private, en waarom werk je op een branch?
2. Je hebt per ongeluk een wachtwoord gecommit en meteen weer weggehaald. Is het
   probleem opgelost? Wat doe je?
3. Wat is het verschil tussen `.env` en `.env.example`?
4. Waarom is een passkey beter dan een sms-code?
5. Wat houdt de pre-commit-hook tegen dat `.gitignore` niet tegenhoudt? En waarom
   gebruik je nooit `--no-verify`?

**Klaar als:** MFA staat aan, de repo is private, de hook hield `.env` tegen,
`controleer.mjs` geeft geen ✗, en de vragen zijn goed.
**Skills:** `geheimen-bewaker`, `agent-veiligheid`, `governance` (§2 wijzigingen).

