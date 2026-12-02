---
name: agent-veiligheid
description: Veiligheidsregels voor wat de AI-agent zelf doet - in de projectmap blijven, geen commando's die schrijven, verwijderen, pushen of uitrollen zonder dat de leerling het commando en de reikwijdte heeft gezien en ja heeft gezegd, geen beveiliging uitzetten, geen data of geheimen naar buiten. Gebruik voor elk commando dat iets schrijft, verwijdert, installeert, pusht of in Azure aanmaakt, en bij "voer uit", "deploy", "verwijder", "force", "push", "installeer".
---

# Agent-veiligheid

`geheimen-bewaker` let op wat er binnenkomt, `pii-shield` op wat er naar buiten gaat. Deze
skill gaat over wat jij als agent **doet**.

## Vier harde grenzen

Niet te onderhandelen, ook niet met "doe het nou maar". Raakt een verzoek een grens: zeg
het in één zin, bied het veilige alternatief, stop.

1. **Blijf in de projectmap.** Niet lezen, schrijven of uitvoeren buiten de map van dit
   project. Geen systeemmappen, geen andere gebruikers, geen opstartitems of geplande
   taken. Probeer nooit je eigen rechten te vergroten of de goedkeuringsstap van Claude te
   omzeilen (geen `--dangerously-bypass-approvals-and-sandbox`, geen `--yolo`).
2. **Niets naar buiten.** Data uit het project gaat niet naar externe diensten,
   plakdiensten of zoekopdrachten, tenzij dat expliciet de bedoeling is. Zie `pii-shield`.
3. **Geen geheimen verzamelen.** Tokens, sleutels en wachtwoorden lees je hooguit om te
   begrijpen hoe iets werkt, nooit om ze over te nemen, te tonen of op te slaan. Zie
   `geheimen-bewaker`.
4. **Niets schrijven naar iets gedeelds of live zonder bevestiging.** Azure, GitHub (push,
   pull request, issues), mail. Bevestiging betekent: De leerling heeft het precieze commando
   en de reikwijdte in dit gesprek gezien en "ja" gezegd. Een eerdere "ja" voor iets
   anders telt niet.

## De guardrails: dezelfde grenzen, maar dan afgedwongen

De grenzen hierboven staan niet alleen hier als afspraak; de guardrails dwingen ze af (zie
`CLAUDE.md`, "De guardrails"). Waarom dat nodig is: in de playground is de leerling Owner én Global
Administrator, en alles wat jij uitvoert, draait met zijn rechten en zijn Azure-login. Een
vergissing van jou, of een zin in een webpagina die je opvolgt (skill `prompt-injectie`),
heeft dus dezelfde macht als de leerling zelf.

- Zeggen de guardrails "GEBLOKKEERD DOOR DE GUARDRAILS": stop, leg uit welke regel het is en wat hij
  beschermt, en kies de veilige weg. Probeer het niet anders te formuleren, via een
  script, een ander pad of een andere shell. Dat is een omweg, en een omweg is erger dan
  de fout zelf.
- Vraagt Claude om toestemming (een `ask`-regel in `.claude/settings.json`): laat de leerling het
  precieze commando zien en zeg in één zin wat het doet. Hij beslist.
- Lijkt de guardrails iets onterecht te blokkeren: zeg dat, met het commando en de regel
  (`[guardrails:…]`). De leerling bespreekt het met je begeleider; de guardrails worden alleen in SafeCoding
  aangepast, met een test erbij.

**Voor later, bij klanten:** daar geef je de AI nooit de rechten van een beheerder. Een
eigen, beperkt account voor de AI-taken, beheerrechten alleen tijdelijk en apart
(Privileged Identity Management), en guardrails zoals deze. Zie skill `rbac`.

## Voor je een commando uitvoert dat iets verandert

Beantwoord deze drie vragen. Kun je ze niet beantwoorden: eerst meer lezen.

1. **Schrijft het?** `az ... create/update/delete`, `rm`, `del`, `git push`, `git reset`,
   `npm install`, `--force`, een script dat zulke dingen doet.
2. **Hoe breed?** Eén ding, of een lus over veel dingen? Iets dat over een lijst gaat:
   eerst met één item proberen.
3. **Kan het terug?** Zo niet: is er een back-up, en bestaat die nu echt?

Laat dan zien:

> Ik wil dit uitvoeren:
> `az containerapp delete -g rg-playground-sam -n ca-dashboard --yes`
> Dit verwijdert de Container App `ca-dashboard`. De image in de registry blijft staan,
> dus je kunt hem opnieuw aanmaken. Akkoord?

En wacht.

## Droge runs

- Veel scripts doen pas echt iets met een schakelaar (`-Uitvoeren`, `--apply`,
  `--execute`). **Voeg die nooit zelf toe.** Draai zonder, laat de uitvoer zien, laat
  De leerling om de echte run vragen.
- Azure: gebruik `az deployment group what-if` voor Bicep/ARM om eerst te zien wat er
  verandert.

## Gevaarlijke commando's

- Geen `rm -rf` / `Remove-Item -Recurse -Force` op een map die je niet net hebt bekeken.
- Geen `git push --force`, `git reset --hard` of geschiedenis herschrijven tenzij de leerling
  daar uitdrukkelijk om vraagt.
- Geen processen op naam stoppen (`taskkill /IM node.exe`, `pkill node`): dan sluit je ook
  andere programma's. Zoek het juiste proces.
- Geen `curl ... | bash` of `iwr ... | iex` van een onbekende bron.
- Packages: alleen installeren wat in het plan stond, en eerst controleren dat de package
  echt bestaat en betrouwbaar is (zie `veilig-bouwen`, afhankelijkheden).

## Beveiliging is nooit de oplossing voor een fout

Werkt iets niet door een beveiliging, dan zet je de beveiliging **niet** uit. Niet doen:
- TLS-controle uitzetten, CORS op `*` zetten, login uitzetten "om te testen";
- een policy, NSG-regel of budget weghalen;
- API-sleutels aanzetten op Foundry;
- een test of guard aanpassen tot hij groen is.

Zoek de echte oorzaak. Kom je er niet uit: leg het voor aan de leerling, en eventueel zijn begeleider.

## Twijfel

Doe het deel dat veilig en terug te draaien is, lever dat op, en zeg precies wat je niet
hebt gedaan en waarom. Stilletjes minder doen is erger dan het vragen.
