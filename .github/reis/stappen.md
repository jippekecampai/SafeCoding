<!--
De kaarten die Cai (de reisbot, .github/reis/bot.mjs) in het issue "Jouw SafeCoding-reis" zet.
Per hoofdstuk een blok dat begint met een regel "kaart: <id>" in een HTML-commentaar; de id's
komen uit de lijst in voortgang.md. Daarnaast: intro (de tekst van het issue), voet (onder
elke kaart), welkom (als de leerling later aan het issue wordt toegevoegd) en einde.
{{login}}, {{repo}}, {{naam}}, {{issues}}, {{eindtoets}} en {{begeleider}} vult Cai zelf in.
Houd ze kort: de echte uitleg geeft Claude (skill reis). Dit bestand hoort bij de guardrails.
-->

<!-- kaart: intro -->
# Jouw SafeCoding-reis

Hoi @{{login}}! Ik ben **Cai**, je reisbot. Welkom bij SafeCoding: veilig bouwen met AI.

Je leert werken met Claude als programmeermaat, in een eigen resourcegroep in Azure, en je
leert waarom elke guardrail er staat. Aan het eind maak je één klus uit je eigen werk
sneller, met een script dat je zelf snapt.

**Zo werkt het**

| Wie | Wat |
|---|---|
| Jij | Doet het werk zelf, op je eigen laptop |
| Claude | Legt uit, kijkt mee, stelt de checkvragen en zet het vinkje in `voortgang.md` |
| Ik (Cai) | Kijk mee vanaf GitHub: bij elke push controleer ik je stap en zet ik de volgende hieronder |
| Je begeleider | Volgt dit issue en ziet waar je bent |

Je werkt in je eigen kopie van de gids, deze repo: **{{repo}}**. Geen codespace nodig:
alles draait op je laptop.

Neem er de tijd voor. Je kunt altijd stoppen en later verdergaan: je voortgang staat in
`voortgang.md` en hier. Na elke stap krijg je van GitHub een mail met wat ik zag en wat de
volgende stap is.

<!-- kaart: welkom -->
Hoi @{{login}}! {{begeleider}} heeft je SafeCoding-reis klaargezet. Ik ben **Cai**, je
reisbot. Bovenaan dit issue staat hoe het werkt; na elke stap krijg je een mail van mij.

<!-- kaart: voet -->
---
> **Zo werk je deze stap af:** open je repo in Claude en zeg **hallo** (de eerste keer)
> of **verder met de reis**.
> Claude legt uit, jij doet het, en Claude stelt de checkvragen. Is het hoofdstuk af, dan
> zet Claude het vinkje in `voortgang.md`. Commit en push dat op je branch: ik controleer
> het en zet hier de volgende stap neer.

<!-- kaart: 0 -->
## Stap 0: Installeren en kennismaken

Eerst zet je alles klaar op je laptop. Daarna maakt Claude kennis: wie je bent, wat je al
kunt en met welk gereedschap je werkt. Dat komt in `voortgang.md`, het geheugen van de gids.

### Wat je doet

1. **Installeren**, eenmalig. Open een terminal (<kbd>⊞ Win</kbd>, typ `Terminal`, <kbd>Enter</kbd>):

   ```powershell
   winget install Anthropic.Claude Git.Git OpenJS.NodeJS.LTS Gitleaks.Gitleaks Microsoft.AzureCLI
   ```

   Sluit de terminal en open een nieuwe.
2. **Je kopie ophalen en klaarzetten.** Plak deze regel in de nieuwe terminal:

   ```powershell
   git clone https://github.com/{{repo}}.git; cd {{naam}}; node scripts/starten.mjs
   ```

   Het startscript zegt bij elke stap wat het doet: de git-hooks aanzetten, de guardrails
   in je Claude-instellingen zetten, een branch `mijn-reis` maken en controleren of alles
   staat.
3. Open de map `{{naam}}` in Claude Desktop (tabblad **Code**, lokale sessie) of in Claude
   Code, en zeg **hallo**. Vanaf hier gaat alles via Claude.

### Klaar als

Je profiel en je route staan in `voortgang.md` en hoofdstuk 0 is afgevinkt. Push het:

```powershell
git add voortgang.md
git commit -m "Hoofdstuk 0"
git push -u origin mijn-reis
```

<details>
<summary>Hulp nodig?</summary><br/>

- `git` of `node` onbekend? Sluit de terminal en open een nieuwe na het installeren.
- Claude reageert niet met een kennismaking? Controleer dat je de map van **je kopie** opende,
  niet een andere map.
- Geen reactie van mij na je push? Kijk bij **Actions** of de workflow **reis** draaide.

</details>

<!-- kaart: 1 -->
## Stap 1: Werken met een AI-programmeermaat

Je leert wat een taalmodel is, waarom het fouten maakt, en hoe je samenwerkt met een AI
die commando's uitvoert: wat hij mag, wat hij eerst vraagt en wat de guardrails tegenhouden.

### Wat je doet

1. Zeg tegen Claude: **verder met de reis**.
2. Volg de uitleg, doe de oefening en beantwoord de checkvragen in je eigen woorden.

### Klaar als

Je de checkvragen goed beantwoordde en Claude hoofdstuk 1 afvinkte. Commit en push `voortgang.md`.

<details>
<summary>Hulp nodig?</summary><br/>

- Iets niet helder? Vraag het gewoon: "leg dat nog eens anders uit".
- Wil je een hoofdstuk opnieuw: "doe hoofdstuk 1 nog een keer".

</details>

<!-- kaart: 2 -->
## Stap 2: Je repo veilig opgezet

Je accounts gaan op slot (MFA, liefst een passkey) en je leert waarom geheimen nooit in Git
horen. Je test zelf de poort: de git-hook die een `.env` tegenhoudt.

### Wat je doet

1. MFA aan op GitHub, je Microsoft-account en Claude.
2. Controleer `gitleaks version` en `node .guardrails/controleer.mjs`.
3. Probeer een `.env` te committen en kijk wat de hook doet.
4. Op GitHub: **Settings → Code security**, Dependabot alerts en Secret scanning aan.

### Klaar als

De hook hield `.env` tegen, `controleer.mjs` geeft geen ✗ en de checkvragen zijn goed.

<details>
<summary>Hulp nodig?</summary><br/>

- Ik meld een `.env` in Git? Haal hem eruit (`git rm --cached .env`) en vervang wat erin stond: het is gelekt.
- `PUSH GEBLOKKEERD` op `main`? Goed zo: werk op je branch `mijn-reis`.

</details>

<!-- kaart: A1 -->
## Stap A1: Je eigen playground inrichten

Een eigen resourcegroep in de dev-tenant, met guardrails die jou beschermen als je je
vergist: policies, een workspace voor logs en een budget.

### Wat je doet

1. Inloggen in de dev-tenant (`az login`) en controleren dat je in de goede tenant zit.
2. Een resourcegroep in een EU-regio, met tags.
3. Policies op je groep, het eerste commando plak je zelf. Probeer daarna iets in `eastus`.
4. Een Log Analytics-workspace en een budget met meldingen.

### Klaar als

Je groep, policies, workspace en budget staan, en je de weigering kunt uitleggen.

<details>
<summary>Hulp nodig?</summary><br/>

- Inloggen opent geen venster? `az config set core.enable_broker_on_windows=false` en opnieuw.
- Verkeerde tenant? Niet verder: opnieuw inloggen in de dev-tenant.

</details>

<!-- kaart: A2 -->
## Stap A2: Rechten, wie en wat mag wat

Je leest wie er rechten heeft op je groep en waar die vandaan komen, en je geeft een
managed identity precies één rol: least privilege.

### Wat je doet

1. `az role assignment list` op je groep, met de overgeërfde rechten.
2. Een managed identity met één datarol op één resource.
3. Gedelegeerde versus application-rechten op Microsoft Graph.

### Klaar als

De identity staat er met één rol, en je kunt uitleggen waarom een app nooit `Owner` krijgt.

<!-- kaart: A3 -->
## Stap A3: Netwerk, NSG's, peering en load balancers

Een VNet met NSG's, een poort veilig openzetten zoals bij een klantverzoek, peering en een
interne load balancer. En daarna alles weer netjes weg.

### Wat je doet

1. VNet met twee subnetten, elk met een NSG.
2. Een poortregel als Bicep: eerst `what-if`, Claude reviewt, dan uitrollen en weer weghalen.
3. Peering met een hub en een interne load balancer met health probe.
4. Opruimen: peering, load balancer en publieke IP's weg.

### Klaar als

De oefeningen zijn gedaan, opgeruimd, en je kunt uitleggen waarom 3389 en 22 nooit open naar internet gaan.

<!-- kaart: A4 -->
## Stap A4: Geheimen en data, Key Vault en storage

Een Key Vault en een storage account die standaard dicht zijn. Je managed identity uit A2
mag precies één geheim lezen.

### Wat je doet

1. Key Vault met RBAC, purge protection en publiek dicht, met één geheim.
2. Storage zonder shared key en zonder publieke blobs.
3. Controleren met de `show`-commando's.

### Klaar als

Beide staan dicht en je identity leest alleen dat ene geheim.

<!-- kaart: A5 -->
## Stap A5: Logging en meldingen

Je stuurt de auditlogs naar je workspace, zoekt met KQL wie het geheim las, en zet een
melding op een wijziging die je wilt zien.

### Wat je doet

1. Diagnostic settings op je Key Vault en storage.
2. Een KQL-query: wie las het geheim, en wanneer?
3. Een melding op een roltoewijzing of een NSG-wijziging.

### Klaar als

De query geeft antwoord en de melding staat.

<!-- kaart: A6 -->
## Stap A6: Bicep en what-if

Wat je met de hand maakte, leg je vast als code in één `main.bicep`, en je leert een
`what-if` lezen voordat je "ja" zegt.

### Wat je doet

1. Zet A1 tot A5 in `main.bicep`, met veilige standaarden.
2. `what-if` tegen je bestaande groep: zie je "geen wijzigingen"?
3. Probeer een Azure Verified Module voor één resource.

### Klaar als

`main.bicep` staat in je repo (ik controleer het) en je kunt een `what-if` lezen.

<!-- kaart: A7 -->
## Stap A7: Je eigen werk makkelijker maken

Nu wordt het van jou: één klus die je vaak doet, sneller en met minder fouten, met een
script dat altijd eerst een dry run doet. Claude kiest er met je één die past bij je werk.

### Wat je doet

1. Kies samen met Claude een klus uit je tickets en projecten.
2. Bouw het script met een dry run, foutafhandeling en een log zonder geheimen.
3. Test het in de dev-tenant met `oefen-`objecten.

### Klaar als

De dry run werkt, het script vangt fouten af, en je zou het bij een klant durven draaien.

<!-- kaart: A8 -->
## Stap A8: Opleveren en opruimen

De laatste stap: controleren, opruimen wat weg kan, en in vijf minuten uitleggen wat je
bouwde. Daarna de eindtoets.

### Wat je doet

1. De controle op je hele resourcegroep.
2. Opruimen: eerst `az resource list`, dan weg wat je zelf maakte.
3. Uitleggen aan een collega: wat, waarom veilig, en wat het je oplevert.
4. De **eindtoets**: Claude geeft je de link.

### Klaar als

Alles is gecontroleerd en opgeruimd, en de eindtoets is gedaan.

<!-- kaart: 3 -->
## Stap 3: Je idee grillen

Voordat je bouwt: wat ga je precies maken, voor wie en waarom? Claude stelt de lastige
vragen; de antwoorden komen in `besluiten.md`.

### Klaar als

`besluiten.md` is ingevuld en je kunt elk besluit uitleggen.

<!-- kaart: 4 -->
## Stap 4: Data-governance, welke data mag je gebruiken

Je classificeert je data, leert wat de AVG van je vraagt, en maakt nepdata om mee te bouwen.

### Klaar als

Het data-register is ingevuld en je nepdata-script werkt.

<!-- kaart: 5 -->
## Stap 5: Plan en test eerst

Eerst een test die faalt, dan de code die hem groen maakt. Zo weet je dat je code doet wat je bedoelt.

### Klaar als

Minstens drie tests zijn groen en gepusht (ik controleer of er tests staan).

<!-- kaart: 6 -->
## Stap 6: Veilig bouwen, de API

Een API die alleen geeft wat nodig is, met de klassieke fouten die je leert voorkomen.

### Klaar als

Een endpoint met tests voor 200 en 401, en je zelfcontrole is schoon.

<!-- kaart: 7 -->
## Stap 7: Azure, je playground leren kennen

De opbouw van Azure, wat er in je playground staat en wat de policies tegenhouden.

### Klaar als

Je kunt je playground uitleggen en hebt een policy-weigering gelezen.

<!-- kaart: 8 -->
## Stap 8: Identiteit en RBAC

Entra ID, RBAC en managed identity: wie mag wat in je app, en hoe lees je dat terug.

### Klaar als

De roltabel en app-rollen staan in `besluiten.md` en de rol-tests zijn groen.

<!-- kaart: 9 -->
## Stap 9: Foundry, een AI-model gebruiken

Een model aanroepen zonder sleutel, met foutafhandeling en een test.

### Klaar als

De aanroep werkt zonder sleutel en de foutafhandeling heeft een test.

<!-- kaart: 10 -->
## Stap 10: AI in je app, orchestratie en context

Een AI-functie waarbij jouw code de regie houdt en het model alleen krijgt wat nodig is.

### Klaar als

De AI-functie heeft groene tests, ook een injectie-test.

<!-- kaart: 11 -->
## Stap 11: Evaluaties

Meten of je AI-functie met het echte model goed en veilig antwoordt.

### Klaar als

Het eval-rapport haalt alle drempels, of de uitzondering staat uitgelegd in `besluiten.md`.

<!-- kaart: 12 -->
## Stap 12: Governance

Laten zien wie wat besloot, waarom, en dat je AI-gebruik klopt.

### Klaar als

Het AI-register is ingevuld.

<!-- kaart: 13 -->
## Stap 13: Deploy, online achter login

Je dashboard als Container App in Azure, alleen bereikbaar na inloggen.

### Klaar als

De app draait, de controle zonder login slaagt en de checklist is doorlopen.

<!-- kaart: 14 -->
## Stap 14: Observability

Zien wat je app doet, zonder persoonsgegevens in je logs, met een melding als het misgaat.

### Klaar als

Telemetrie is zichtbaar, de logcheck is schoon en de melding staat.

<!-- kaart: 15 -->
## Stap 15: Opleveren, onderhouden, opruimen

Zelfstandig opleveren, je omgeving onderhouden en opruimen. Daarna de eindtoets.

### Klaar als

Je pull request is gemerged, de controle is gedaan, je presentatie is gegeven en de eindtoets is gedaan.

<!-- kaart: einde -->
## Je reis is klaar, @{{login}}!

Elke stap is gedaan en gecontroleerd. Je hebt veilig gebouwd in Azure, met een AI als maat,
en je weet waarom elke guardrail er staat.

**De afsluiter: de eindtoets.** Open hem hier en maak hem af: {{eindtoets}}
Een spel in acht levels over de hele reis, met drie open vragen. {{begeleider}} ziet je
uitslag.

Wat nu? Je repo is van jou. Bouw verder, en begin voor iets nieuws een nieuw gesprek met
Claude. De guardrails blijven gewoon aan staan.

Ik sluit dit issue. Bedankt voor de reis!
