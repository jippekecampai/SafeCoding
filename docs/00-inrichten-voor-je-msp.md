# 0. De gids inrichten voor je MSP

Voor de begeleider: de beheerder die SafeCoding voor zijn collega's klaarzet. Doe dit één
keer; daarna kunnen collega's de [README](../README.md) volgen en "hallo" zeggen.

SafeCoding is een gids voor Claude Code: Claude begeleidt een collega door veilig bouwen
in Azure, en **guardrails** (een hook, toestemmingsregels, git-hooks, GitHub-controles en
Azure Policy) dwingen de regels af. Alles is Nederlandstalig.

## Licentie

Gebruik je SafeCoding in je bedrijf, dan heb je een commerciële licentie nodig; zie
[Licentie in de README](../README.md#licentie).

## 1. Een eigen kopie

Maak een kopie (fork of nieuwe repo met deze inhoud) in de GitHub-organisatie van je MSP.
Wijzigingen aan de gids gaan daarna via pull requests, zodat jij ziet wat er verandert aan
de guardrails.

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

In de gids staat overal `devtenant.onmicrosoft.com`. Vervang dat door je eigen dev-tenant,
zodat elk commando kant-en-klaar te plakken is (in PowerShell, in de map van de repo):

```powershell
git grep -l "devtenant.onmicrosoft.com" | ForEach-Object { (Get-Content $_ -Raw) -replace "devtenant\.onmicrosoft\.com", "jouwtenant.onmicrosoft.com" | Set-Content $_ -NoNewline }
```

Vervang `jouwtenant.onmicrosoft.com` in dat commando eerst door je eigen tenant. Vul daarna in
[`CLAUDE.md`](../CLAUDE.md) de sectie **"Jouw MSP"** in.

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

## 6. GitHub

De workflow [`veiligheid`](../.github/workflows/veiligheid.yml) controleert bij elke pull
request of de guardrails er staan en slagen, scant op geheimen en draait de tests. De job
`uitrollen` (alleen voor de route dashboard) doet niets tot je de variabele `UITROLLEN` en
de Azure-gegevens (OIDC) instelt; zie de commentaarregels in de workflow.

## Controle

- `node .guardrails/controleer.mjs` zegt "De guardrails staan."
- `node --test .guardrails/` is groen.
- Een collega zegt "hallo" in het Code-tabblad van Claude Desktop en krijgt de kennismaking.
