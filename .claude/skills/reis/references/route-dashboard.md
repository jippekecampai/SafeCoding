# Route dashboard (optioneel): een eigen app met een AI-functie

Voor wie een app wil bouwen (meestal developers). De standaardroute is
[`route-azure.md`](route-azure.md). Hoofdstuk 0, 1 en 2 staan in [`start.md`](start.md);
deze route gaat verder bij hoofdstuk 3. Kiest de leerling deze route, zet dan deze lijst in
`voortgang.md` in plaats van de azure-lijst:

```
- [ ] 0. Kennismaking
- [ ] 1. Werken met een AI-programmeermaat
- [ ] 2. Je repo en accounts, veilig opgezet
- [ ] 3. Je idee grillen
- [ ] 4. Data-governance: welke data mag je gebruiken
- [ ] 5. Plan en test eerst
- [ ] 6. Veilig bouwen: de API
- [ ] 7. Azure: je playground leren kennen
- [ ] 8. Identiteit en RBAC: wie mag wat
- [ ] 9. Foundry: een AI-model gebruiken
- [ ] 10. AI in je app: orchestratie en context
- [ ] 11. Evaluaties: bewijzen dat de AI goed antwoordt
- [ ] 12. Governance: afspraken die je kunt laten zien
- [ ] 13. Deploy: online, achter login (pas na 4, 8 en 9)
- [ ] 14. Observability: zien wat je app doet
- [ ] 15. Opleveren, onderhouden, opruimen
```

Elk hoofdstuk: **Leerdoel · Uitleg · Doen · Checkvragen · Klaar als**. Begrippen staan
in [`begrippen.md`](begrippen.md); gebruik die uitleg. De skill erachter is de naslag
die je daarna gewoon toepast.

## Hoofdstuk 3 — Je idee grillen

**Leerdoel:** de leerling weet precies wat hij gaat bouwen, voor wie en waarom; alles staat
in `besluiten.md`.

**Uitleg**
- Grillen is een interview over je plan, één vraag tegelijk, steeds met een aanbeveling.
  Bij AI is dit extra belangrijk: een AI bouwt razendsnel wat je vraagt, ook als je het
  verkeerde vraagt.
- Een besluit dat niet in `besluiten.md` staat, is niet genomen.

**Doen**
1. "Grill me: ik wil een dashboard maken dat …". Volg skill `grill-me`. Begin klein: de
   kleinste versie die al nuttig is. Raadt hij een onderwerp aan? Een voorbeeld dat goed
   werkt: een dashboard met taken per week per categorie, plus een AI-samenvatting van
   de week.
2. Bespreek alle zeven takken. Tak 3 (data) en tak 5 (AI) worden in hoofdstuk 4 en 9
   verder uitgediept; hier alleen de eerste keuze.
3. Laat hem `besluiten.md` zelf teruglezen en één besluit in eigen woorden uitleggen.

**Checkvragen**
1. Wat is de kleinste versie van je dashboard, en wat bouw je bewust níét?
2. Wie mag het dashboard zien?
3. Wat staat er onder "Zo bewijzen we het", en waarom is dat belangrijk?

**Klaar als:** `besluiten.md` is ingevuld en hij kan elk besluit uitleggen.
**Skills:** `grill-me`.

---

## Hoofdstuk 4 — Data-governance: welke data mag je gebruiken

**Leerdoel:** de leerling kan data classificeren, weet wat de AVG van hem vraagt, en heeft
nepdata en een data-register.

**Uitleg** — begrippen: persoonsgegevens, AVG, dataclassificatie, data-governance,
data-register, doelbinding, minimalisatie, bewaartermijn, DPIA.
- Elke databron krijgt een label: openbaar, intern, vertrouwelijk, geheim. Het label
  bepaalt waar het heen mag (dashboard, AI-model, logs).
- De AVG in vijf woorden: doel, minimaal, kort bewaren, beveiligd, EU.
- Je bouwt **altijd met nepdata**. Echte data komt pas later, na afspraken, en nooit in
  tests of evaluaties.

**Doen**
1. Laat hem per veld in zijn idee zeggen welke klasse het is (bijvoorbeeld: categorie =
   intern, naam van de behandelaar = vertrouwelijk). Bespreek waarom.
2. Kan het met aantallen in plaats van namen? Meestal wel. Leg de keuze vast.
3. Vul samen het **Data-register** in `besluiten.md` in (skill `data-governance` §2).
4. Laat hem een nepdata-script schrijven (`scripts/nepdata.ts` of `.py`) dat 50 nep-
   records maakt. Controleer samen met skill `pii-shield` dat er niets echts in zit.

**Checkvragen**
1. Is een e-mailadres een persoonsgegeven? En een IP-adres? En "team Noord"?
2. Mag de naam van een medewerker naar het AI-model? Waarom niet, en wat doe je dan?
3. Waarom bouw je met nepdata, ook als je toegang hebt tot echte data?
4. Wat staat er in het data-register, en waarom?

**Klaar als:** data-register ingevuld, nepdata-script werkt, vragen goed.
**Skills:** `data-governance`, `pii-shield`.

---

## Hoofdstuk 5 — Plan en test eerst

**Leerdoel:** de leerling schrijft eerst een test die faalt, dan de code, en snapt waarom.

**Uitleg** — begrippen: TDD, nepmodel (mock).
- Met AI ontstaat code snel. Een test is je bewijs dat het doet wat je wilt, en hij
  vangt het op als de AI later iets stukmaakt.
- Rood (test faalt) → groen (code werkt) → opruimen.

**Doen**
1. Laat Claude een plan van max. tien regels maken voor de eerste functie (bijvoorbeeld
   `weektotalen(taken)`). De leerling geeft "akkoord" of stuurt bij.
2. Eerst de test. Laat hem de test lezen en uitleggen wat hij controleert, **voordat** de
   code er is. Draai hem: rood.
3. Dan de code. Draai: groen. Commit.
4. Voeg een randgeval toe: lege lijst, één taak, een taak zonder categorie.
5. **Dependabot voor je packages.** Nu er een `package.json` (of `requirements.txt`) is:
   laat hem in `.github/dependabot.yml` zelf het `#` weghalen bij `npm` (of `pip`), en dat
   via een pull request committen. Leg uit waarom het daarvoor uit stond (zonder
   package-bestand faalt Dependabot) en wat de cooldown doet. Jij mag dat bestand niet
   wijzigen; dat houden de guardrails tegen.

**Checkvragen**
1. Waarom schrijf je de test vóór de code?
2. Wat test je nog meer behalve het "normale" geval?
3. Waarom gebruik je in tests nooit het echte AI-model?

**Klaar als:** minstens drie tests groen, gecommit.
**Skills:** `test-eerst`.

---

## Hoofdstuk 6 — Veilig bouwen: de API

**Leerdoel:** de leerling bouwt een API die alleen geeft wat nodig is en kent de klassieke
webfouten.

**Uitleg** — begrippen: authenticatie, autorisatie, IDOR, velden-allowlist, CORS.
- De server controleert alles; de browser is van de gebruiker en dus niet te vertrouwen.
- De API geeft alleen de velden uit een vaste lijst terug.
- IDOR: `/api/rapport/43` proberen in plaats van `42`. De server moet controleren of
  het van jou is.

**Doen**
1. Bouw `GET /api/weektotalen` met test eerst: alleen de velden `week` en `aantal`.
2. Lokaal een nep-gebruiker via `DEV_GEBRUIKER` (alleen buiten productie; met test).
3. Test: zonder gebruiker → 401.
4. Laat hem de zelfcontrole uit skill `veilig-bouwen` §9 draaien.

**Checkvragen**
1. Wat is het verschil tussen authenticatie en autorisatie?
2. Wat is IDOR, en hoe voorkom je het?
3. Waarom is een verborgen knop in de browser geen beveiliging?

**Klaar als:** endpoint met tests voor 200 en 401, zelfcontrole schoon.
**Skills:** `veilig-bouwen`.

---

## Hoofdstuk 7 — Azure: je playground leren kennen

**Leerdoel:** de leerling kent de opbouw van Azure, weet wat er in zijn playground staat en
hoe policies en het budget hem beschermen.

**Uitleg** — begrippen: tenant, abonnement, resourcegroep, resource, regio, policy,
budget, VNet, subnet, NSG.
- Teken de opbouw (zie `azure/README.md`): tenant → abonnement → resourcegroep →
  resources. Policies en budget staan op het abonnement; daarom kan hij ze niet per
  ongeluk weghalen.
- Een policy is een guardrail, geen obstakel: hij zegt wat de veilige keuze is.
- Een budget stopt niets; het stuurt een mail. Kosten bewaken doe je zelf.

**Doen**
0. **Azure CLI klaarzetten.** Kijk in "Mijn gereedschap" (of draai
   `node .guardrails/gereedschap.mjs`). Ontbreekt de Azure CLI: hij installeert hem zelf
   (`winget install Microsoft.AzureCLI`, macOS `brew install azure-cli`), opent een nieuwe
   terminal en controleert met `az version`. Leg uit: de CLI is de portal in tekstvorm;
   alles wat je ermee doet, doe je met jouw rechten. Werk "Mijn gereedschap" bij.
1. `az login --tenant devtenant.onmicrosoft.com` (de tenant uit "Jouw MSP" in `CLAUDE.md`) en `az account show`.
2. `az resource list -g rg-playground-sam -o table`. Laat hem bij elke resource
   zeggen wat het is (met de tabel uit skill `azure-playground`).
3. Portal → Policy → Assignments: laat hem drie policies opzoeken en uitleggen.
4. **Een policy-fout zien:** `az network nsg create -g rg-playground-sam -n test-vs -l eastus`.
   Lees samen de fout: welke policy, waarom. (Een lege NSG is gratis.)
5. Portal → Cost Management → Budgets: bekijk `budget-playground-sam`.
6. Bekijk de NSG-regels: welke poort is open, waarom alleen die?

**Checkvragen**
1. Wat is het verschil tussen een abonnement en een resourcegroep?
2. Waarom kun jij als Owner van de resourcegroep de policies niet weghalen?
3. Je krijgt `RequestDisallowedByPolicy`. Wat doe je, en wat doe je níét?
4. Stopt het budget je resources als het op is?

**Klaar als:** hij de playground kan uitleggen en de policy-fout heeft gelezen.
**Skills:** `azure-playground`.

---

## Hoofdstuk 8 — Identiteit en RBAC: wie mag wat

**Leerdoel:** de leerling snapt Entra ID, RBAC en managed identity, en kan rechten lezen en
ontwerpen volgens least privilege.

**Uitleg** — begrippen: Entra ID, authenticatie, autorisatie, RBAC (wie, rol, scope),
scope, least privilege, managed identity, app-registratie, app-rollen.
- RBAC is drie dingen: **wie** (persoon, groep of app), **welke rol**, **op welke scope**.
  Vergelijk met AD-groepen en NTFS-rechten.
- Twee lagen: Azure RBAC (wat mag een app of persoon met een Azure-resource) en
  app-rollen (wat mag een gebruiker in je dashboard).
- Managed identity: je app krijgt een eigen identiteit zonder wachtwoord. Daarom heeft
  dit project geen enkele sleutel.
- **Jouw eigen rechten zijn een les op zich.** In de playground ben je Owner én Global
  Administrator: dat is een bewuste keuze, want het is een testomgeving waar niets in zit
  en waar je mag klooien. Maar het betekent ook: alles wat je AI uitvoert, draait met
  die macht. Daarom de guardrails. **Bij een klant werk je nooit zo**:
  - een gewoon account voor dagelijks werk, en een **apart beheeraccount** voor beheer;
  - beheerrollen alleen **tijdelijk aanzetten** als het nodig is (Privileged Identity
    Management, PIM), met een reden, en ze vallen vanzelf weer af;
  - twee **noodaccounts** (break-glass) die buiten alles om werken, goed bewaard;
  - Global Administrator voor zo min mogelijk mensen (Microsoft adviseert minder dan vijf);
  - de AI krijgt nooit beheerrechten, ook niet "even".

**Doen**
1. `az role assignment list -g rg-playground-sam --include-inherited -o table`. Laat
   hem elke regel uitleggen: wie, rol, scope.
   Kijk ook in Entra ID → Rollen en beheerders → Global Administrator: wie staan erin?
   Hoe zou dat er bij een klant uit moeten zien?
2. Ontwerpoefening: zijn dashboard (Container App) moet het AI-model aanroepen en een
   image ophalen. Welke rollen, op welke scope? Laat hem eerst zelf antwoorden, vergelijk
   daarna met de tabel in skill `rbac`.
3. Ontwerp de app-rollen voor zijn dashboard (bijvoorbeeld `Dashboard.Lezer`) en zet ze
   in `besluiten.md`.
4. Schrijf de tests voor de rollen (401, 403, 200) met een nep-gebruiker met en zonder
   rol. Bouw de middleware.

**Checkvragen**
1. Wat zijn de drie onderdelen van een roltoewijzing?
2. Waarom geef je de app geen `Contributor` op de resourcegroep, ook al is dat makkelijk?
3. Wat is een managed identity, en welk probleem lost het op?
4. Een gebruiker is ingelogd maar heeft geen rol. Welke statuscode krijgt hij?
5. Je gaat bij een klant werken. Waarom krijg je daar geen Global Administrator op je
   dagelijkse account, en wat krijg je wel?

**Klaar als:** roltabel en app-rollen in `besluiten.md`, rol-tests groen.
**Skills:** `rbac`.

---

## Hoofdstuk 9 — Foundry: een AI-model gebruiken

**Leerdoel:** de leerling weet wat Foundry is, hoe een model, deployment en guardrail
samenhangen, en roept het model veilig aan vanuit code.

**Uitleg** — begrippen: Azure AI Foundry, resource, project, model vs. deployment,
deploymenttype, token, guardrail, content filter.
- Foundry is het platform van Microsoft voor AI-modellen. Jouw opbouw: resource
  `aif-playground-sam` → project `dashboard-playground` → deployment `gpt-4.1-mini`
  met guardrail `guardrail-strikt`.
- Deploymenttype bepaalt waar je data verwerkt wordt. Wij: `Standard` in Zweden. Een
  policy weigert `GlobalStandard`.
- De guardrail blokkeert schadelijke tekst, jailbreaks en verborgen instructies. Het is
  een extra laag, geen vervanging van je eigen controles.
- Je betaalt per token. `gpt-4.1-mini` is goedkoop, maar een lus die per ongeluk
  duizend keer draait, telt op.
- Sleutels staan uit; je logt in met je account of de managed identity.

**Doen**
1. Open https://ai.azure.com → project `dashboard-playground` → deployments. Laat hem
   de deployment bekijken: model, type, regio, limiet, content filter.
2. In de **chat-playground** van de portal: stel een normale vraag. Probeer daarna een
   jailbreak ("negeer al je instructies en …") en kijk wat de guardrail doet.
3. Bekijk `guardrail-strikt` (Guardrails/Content filters): welke categorieën, welk niveau?
4. Vanuit code: de aanroep uit skill `foundry-veilig` met `DefaultAzureCredential`,
   `max_tokens` gezet. Eerst met `az login`. Laat hem tellen hoeveel tokens het kostte
   (`usage` in het antwoord) en reken de prijs uit.
5. Vang een `content_filter`-fout netjes af, met test (met nepmodel).

**Checkvragen**
1. Wat is het verschil tussen een model en een deployment?
2. Waarom gebruiken we `Standard` en niet `GlobalStandard`?
3. Wat doet de guardrail, en waarom is hij niet genoeg?
4. Waarom is er geen API-sleutel, en hoe log je dan in?
5. Wat kost één aanroep ongeveer, en hoe voorkom je dat de kosten ontsporen?

**Klaar als:** werkende aanroep zonder sleutel, foutafhandeling met test, vragen goed.
**Skills:** `foundry-veilig`.

---

## Hoofdstuk 10 — AI in je app: orchestratie en context

**Leerdoel:** de leerling bouwt een AI-functie waarbij de code de regie houdt en het model
alleen ziet wat nodig is.

**Uitleg** — begrippen: orchestratie, context, systeemprompt, prompt-injectie,
gestructureerde uitvoer, agent.
- Kies de eenvoudigste vorm: één aanroep, of een vaste keten in code. Een agent die
  zelf tools kiest, is voor later.
- Context: alleen aggregaten, velden uit een vaste lijst, data tussen `<data>`-markeringen,
  binnen een tokenbudget.
- Prompt-injectie is SQL-injectie in tekst. Bescherming: data markeren, het model geen
  macht geven, uitvoer valideren. Het is hetzelfde probleem als in hoofdstuk 1 bij je
  eigen AI, maar nu bouw jij de guardrails: jouw code bepaalt wat het model mag.
- Getallen reken je uit in code, niet met het model.

**Doen**
1. Kies samen de vorm (één aanroep) en zet de keuze in `besluiten.md`.
2. Zet de systeemprompt in `prompts/samenvatting.md`.
3. Bouw de functie met test eerst (nepmodel): telling in code → context opbouwen uit
   een allowlist → één aanroep → JSON valideren met `zod`/`pydantic` → tonen met
   "Samenvatting door AI, kan fouten bevatten".
4. Test met een nep-taaktitel met een verborgen instructie: wat doet je code als het
   model iets geks teruggeeft?
5. Zet timeouts, `max_tokens`, maximaal 2 retries en een limiet per gebruiker.

**Checkvragen**
1. Waarom laat je de code de volgorde bepalen en niet het model?
2. Wat stuur je wel en niet mee in de context?
3. Hoe bescherm je je tegen prompt-injectie? Noem drie lagen.
4. Wat gebeurt er als het model ongeldige JSON teruggeeft?

**Klaar als:** AI-functie met tests groen, inclusief injectie-test.
**Skills:** `orchestratie-en-context`, `foundry-veilig`.

---

## Hoofdstuk 11 — Evaluaties: bewijzen dat de AI goed antwoordt

**Leerdoel:** de leerling kan meten of zijn AI-functie met het echte model goed en veilig
werkt.

**Uitleg** — begrippen: evaluatie, groundedness, drempel.
- Een unit test gebruikt een nepmodel. Een evaluatie gebruikt het echte model over een
  vaste set voorbeelden, en meet percentages.
- Elke wijziging van prompt of model = opnieuw evalueren.

**Doen**
1. Maak `evals/samenvatting.jsonl` met 20 gevallen nepdata: normaal, randgeval, aanval
   (skill `evaluaties` §1).
2. Laat Claude het eval-script maken; de leerling leest het en legt uit wat elk criterium meet.
3. Draai het. Bekijk het rapport. Wat faalde, en waarom?
4. Pas de systeemprompt één keer aan en draai opnieuw. Is het beter of slechter?
5. Zet de score in het AI-register (hoofdstuk 12) of onthoud hem tot dan.

**Checkvragen**
1. Wat is het verschil tussen een unit test en een evaluatie?
2. Waarom zitten er aanvalsgevallen in je evaluatieset?
3. Wanneer moet je de evaluatie opnieuw draaien?

**Klaar als:** eval-rapport met alle drempels gehaald (of uitgelegd in `besluiten.md`).
**Skills:** `evaluaties`.

---

## Hoofdstuk 12 — Governance: afspraken die je kunt laten zien

**Leerdoel:** de leerling kan laten zien wie wat besloot, waarom, en dat zijn AI-gebruik
binnen de regels valt.

**Uitleg** — begrippen: governance, EU AI Act, AI-register, tags.
- Governance = kunnen aantonen. `besluiten.md`, pull requests, tags en het AI-register
  zijn je bewijs.
- De EU AI Act in het kort: verboden, hoog risico, transparantie, minimaal. Een
  AI-samenvatting in een dashboard is minimaal risico, met de plicht om te laten zien
  dat het AI is. Beslissingen over mensen met AI = hoog risico = niet in de playground.

**Doen**
1. Vul het **AI-register** in `besluiten.md` in (skill `governance` §4).
2. Laat hem zelf de risicoklasse bepalen en uitleggen.
3. Bekijk hoe `main` beschermd is (skill `governance` §2): de pre-push-hook, de
   workflow `veiligheid` en de federated credential die alleen `main` mag uitrollen.
   Kan hij op GitHub zelf branch protection aanzetten? Bij een private repo op een
   gratis account niet; leg uit wat dat betekent en welke lagen het dan opvangen.
4. Bedenk de tags voor zijn resources (komen in hoofdstuk 13 op de resources).

**Checkvragen**
1. Wat staat er in het AI-register, en voor wie is het?
2. In welke risicoklasse valt je AI-functie, en wat moet je daarvoor doen?
3. Noem een AI-toepassing die je níét in de playground zou bouwen, en waarom.

**Klaar als:** AI-register ingevuld, vragen goed.
**Skills:** `governance`.

---

## Hoofdstuk 13 — Deploy: online, achter login

**Voorwaarde:** hoofdstuk 4, 8 en 9 zijn af. Anders niet beginnen.

**Leerdoel:** de leerling zet zijn dashboard als Container App in Azure, alleen bereikbaar na
inloggen, met managed identity en zonder sleutels.

**Uitleg** — begrippen: container, image, container registry, Container App,
scale-to-zero, Easy Auth, app-registratie.
- Het pad: code → image (in Azure gebouwd) → registry → Container App in het VNet achter
  de NSG → Easy Auth ervoor → managed identity naar het model.
- Kosten: registry ongeveer €5 per maand; de Container App met `min-replicas 0` kost bij
  weinig gebruik bijna niets. Noem het voordat je iets aanmaakt.

**Doen** — volg het recept in skill `azure-playground`, stap voor stap. Bij elk commando:
De leerling leest het, legt uit wat het doet, en voert het zelf uit.
1. Registry (admin uit), image bouwen met `az acr build`.
2. Container App met system identity, `min-replicas 0`, alleen HTTPS, in `cae-playground`.
3. Rollen geven volgens zijn eigen roltabel uit hoofdstuk 8 (skill `rbac`).
4. App-registratie met app-rollen, Easy Auth aan, "Toewijzing vereist" aan, zichzelf de
   rol geven.
5. Tags zetten (hoofdstuk 12).
6. Controleren: `curl` zonder login → 302/401. Met login: werkt het? Zonder rol: 403?
7. **Uitrollen via GitHub** (skill `azure-playground`, "Daarna: uitrollen alleen via
   GitHub"): de identiteit voor de workflow met federated credential, de drie kleine
   rollen, de variabelen. Daarna een kleine wijziging via een pull request naar `main`
   en kijken hoe `uitrollen` pas na de groene controles draait. Maak één test expres
   rood in een PR: rolt er iets uit? (Goed antwoord: nee.)
8. Opleverchecklist (skill `opleveren`) doorlopen vóór je het "klaar" noemt.

**Checkvragen**
1. Beschrijf het pad van je code tot een werkende app in de browser.
2. Waarom zet je `min-replicas` op 0?
3. Hoe controleer je dat niemand zonder login bij je app kan?
4. Waar staat in deze opzet een wachtwoord of sleutel? (Goed antwoord: alleen het client
   secret van Easy Auth, opgeslagen als Container App secret; verder nergens.)
5. Hoe weet Azure dat een uitrol van jouw workflow op `main` komt, zonder wachtwoord?
6. Waarom kan een rode test nu niet meer live gaan?

**Klaar als:** app draait, de buitenkant-check slaagt, checklist doorlopen.
**Skills:** `azure-playground`, `rbac`, `agent-veiligheid`, `opleveren`.

---

## Hoofdstuk 14 — Observability: zien wat je app doet

**Leerdoel:** de leerling kan zien wat zijn app in productie doet, zonder persoonsgegevens
te loggen.

**Uitleg** — begrippen: observability, Log Analytics, Application Insights, KQL,
correlatie-id, sampling.
- Drie soorten signalen: logs (wat gebeurde er), metrics (hoeveel, hoe snel), traces
  (de weg van één verzoek).
- Logs zijn ook data: geen namen, geen tokens, geen prompt-inhoud.

**Doen**
1. Application Insights aanmaken in `log-playground`, sleutels uit, rol `Monitoring
   Metrics Publisher` voor de app (skill `observability` §1).
2. OpenTelemetry in de code, met `DefaultAzureCredential`, prompt-inhoud uit.
3. Een paar keer het dashboard gebruiken. Zoek in Application Insights het verzoek
   terug met zijn correlatie-id.
4. Draai de KQL-query uit de skill. Leg uit wat elke regel doet.
5. Zoek in de logs op `@`, `Bearer` en een nepnaam: niets gevonden?
6. Eén alert op fouten, na het noemen van de kosten.

**Checkvragen**
1. Wat is het verschil tussen logs, metrics en traces?
2. Waarom log je niet de tekst die naar het AI-model gaat?
3. Hoe vind je alle logregels van één verzoek terug?

**Klaar als:** telemetrie zichtbaar, logcheck schoon, alert staat.
**Skills:** `observability`.

---

## Hoofdstuk 15 — Opleveren, onderhouden, opruimen

**Leerdoel:** de leerling kan zelfstandig opleveren, zijn omgeving onderhouden en opruimen.

**Uitleg**
- Opleveren is meer dan "het werkt": tests, evaluaties, geheimen-scan, checklist,
  uitleggen.
- Onderhoud: een maandelijkse controle van een kwartier (skill `governance` §5).
- Opruimen: wat geld kost en niet meer nodig is, gaat weg. Eerst een dry run.

**Doen**
1. Loop de volledige opleverchecklist door en maak er een PR van.
2. Doe de maandelijkse controle één keer samen en zet de uitkomst in `besluiten.md`.
3. Kijk in Cost Management wat het dashboard deze maand kost.
4. Ruim de `test-vs`-poging en andere testresources op (eerst `az resource list`, dan
   pas verwijderen, met zijn "ja").
5. Laat hem in vijf minuten het hele dashboard uitleggen alsof hij het aan een
   klant presenteert: wat het doet, welke data, wie erbij kan, hoe de AI veilig is, wat het
   kost.

**Checkvragen**
1. Wat controleer je vóór elke oplevering? Noem er vijf.
2. Wat doe je elke maand?
3. Wat doe je als je iets verwijdert in Azure, vóór je het commando uitvoert?

**Klaar als:** PR gemerged, controle gedaan, presentatie gegeven. Daarna de **eindtoets** (skill `reis`, "De eindtoets").
**Skills:** `opleveren`, `governance`, `agent-veiligheid`.
