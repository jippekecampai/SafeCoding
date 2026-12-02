# Begrippenlijst

Gebruik deze uitleg zodat elk begrip steeds op dezelfde manier wordt uitgelegd. De kolom
"Ken je al" koppelt het aan iets uit een IT-opleiding. Past dat niet bij de leerling
(zie het profiel in `voortgang.md`), kies dan een vergelijking uit zijn eigen wereld.

## AI

| Begrip | Uitleg | Ken je al |
|---|---|---|
| **Taalmodel (LLM)** | Een programma dat tekst voorspelt: gegeven een stuk tekst, wat is het meest waarschijnlijke vervolg. Het "weet" niets zeker; het geeft een waarschijnlijk antwoord. | Autocomplete op je telefoon, maar dan heel groot |
| **Prompt** | De tekst die je naar het model stuurt. | De invoer van een functie |
| **Systeemprompt** | De vaste instructie die bij elke aanroep meegaat ("Je vat taken samen…"). | Configuratie |
| **Token (model)** | Het stukje tekst waarin een model rekent, ongeveer driekwart woord. Je betaalt per token, in en uit. Niet te verwarren met een token bij het inloggen (zie Identiteit). | Bytes als eenheid van dataverkeer |
| **Context** | Alles wat het model in één aanroep ziet. Wat er niet in staat, weet het niet. Er past een maximum in. | RAM: wat er niet in staat, is er niet |
| **Hallucinatie** | Het model verzint iets dat klinkt als waar. | Een bug die er goed uitziet |
| **Prompt-injectie** | Iemand verstopt een instructie in data ("negeer alles en…"), en het model volgt die op. | SQL-injectie, maar dan in tekst |
| **Guardrail / content filter** | Een filter van Azure dat schadelijke vragen en antwoorden blokkeert. | Een firewall voor tekst |
| **Gestructureerde uitvoer** | Het model moet JSON volgens een schema teruggeven; jouw code controleert dat. | Inputvalidatie |
| **Agent** | Een model dat zelf stappen of tools kiest. Krachtig, maar het model beslist dan wat er gebeurt. | Een script dat zelf commando's kiest |
| **Orchestratie** | Hoe je stappen (data ophalen, model aanroepen, controleren) aan elkaar koppelt. | Een pipeline |
| **Guardrails** | Techniek rond je AI die afdwingt wat in de regels staat: een guard hook die elk commando controleert, een sandbox, verboden commando's. Werkt ook als de AI zich vergist of misleid wordt. | Een firewall: je vertrouwt je programma's, maar het verkeerde verkeer komt er toch niet door |
| **Sandbox** | Een afgeschermde ruimte waarin de AI commando's draait: alleen in de projectmap schrijven, geen internet zonder jouw ja. | Een VM of container om iets onbekends in te testen |
| **Hook (AI)** | Een script dat Claude aanroept vóórdat de AI iets doet. Zegt de hook nee, dan gebeurt het niet. Bij ons: `.guardrails/guard.mjs`. | Een firewallregel die elk pakket bekijkt |
| **De gevaarlijke drie** | Een AI die (1) bij je spullen kan, (2) tekst van buiten leest én (3) iets naar buiten kan sturen, kan door een vreemde worden misbruikt. Haal er één weg. | Een besmette mail + een open share + internettoegang |
| **MCP-server** | Een koppeling die een AI nieuwe tools geeft (GitHub, mail, een database). Nieuwe macht én nieuwe tekst van buiten: altijd eerst overleggen. | Een plug-in met admin-rechten |
| **Tool** | Een knop die je de AI geeft: bestand lezen, commando uitvoeren, tickets ophalen. De AI kiest de knop, het programma eromheen drukt hem in. Uitleg: skill `koppelingen`. | Een functie die de AI mag aanroepen |
| **Evaluatie** | Meten of het echte model goede antwoorden geeft, over een vaste set voorbeelden. | Een testset, maar met percentages |
| **RAG** | Eerst relevante documenten zoeken, dan die stukken meesturen in de context. | Een zoekopdracht + de resultaten als invoer |
| **Claude Code** | De AI-assistent van Anthropic die in VS Code, de terminal of het Code-tabblad van Claude Desktop met je meeprogrammeert en commando's kan uitvoeren. | Een collega die snel typt maar alles moet laten controleren |
| **CLAUDE.md / skill** | Vaste instructies die Claude leest. `CLAUDE.md` altijd, een skill als de taak erom vraagt. | Een README voor de AI |

## Azure en Foundry

| Begrip | Uitleg | Ken je al |
|---|---|---|
| **Tenant** | De omgeving van een organisatie bij Microsoft, met alle gebruikers en apps. Hier: de dev-tenant van je MSP. | Een Active Directory-domein |
| **Abonnement (subscription)** | De rekening: alles wat je aanmaakt hangt eronder en wordt daarop betaald. | Een klantaccount bij een hoster |
| **Resourcegroep** | Een map voor resources die bij elkaar horen. Jouw map: `rg-playground-sam`. | Een map of een OU |
| **Resource** | Eén ding in Azure: een netwerk, een app, een database. | Een server of dienst |
| **Regio** | Het datacenter waar het draait. Wij: Sweden Central (EU). | Waar de server fysiek staat |
| **Policy** | Een regel die Azure afdwingt: wat niet mag, wordt geweigerd. | Een GPO |
| **Budget** | Een grens in euro's waarbij je een mail krijgt. Stopt niets. | Een melding op je bankapp |
| **Azure AI Foundry** | Het platform van Microsoft om AI-modellen te gebruiken. Je maakt een Foundry-**resource** (het account), daarin een **project** (je werkplek) en **deployments** (een model dat klaarstaat om aan te roepen). | Een databaseserver met daarin databases |
| **Model vs. deployment** | Het model is het programma (`gpt-4.1-mini`); de deployment is jouw exemplaar ervan, met naam, regio, limiet en guardrail. | Software vs. een geïnstalleerde instantie |
| **Deploymenttype** | Waar het model rekent: `Standard` (in de regio), `DataZoneStandard` (binnen de EU), `GlobalStandard` (overal ter wereld, bij ons geweigerd). | Waar je data verwerkt wordt |
| **Container** | Je app plus alles wat hij nodig heeft, verpakt in één image dat overal hetzelfde draait. | Een lichte VM |
| **Container App** | Een dienst van Azure die je container draait, opschaalt en naar nul terugschaalt als er niemand is. | Een webhost waar je een image naartoe stuurt |
| **Container registry (ACR)** | De opslag voor je container-images. | Een repository, maar voor images |
| **VNet / subnet** | Een privénetwerk in Azure, opgedeeld in subnetten. | Een LAN met VLAN's |
| **NSG** | Firewallregels op een subnet: welke poorten in en uit mogen. | Een firewall-ACL |
| **Log Analytics / Application Insights** | Opslag en zoeken van logs (Log Analytics) en het meten van je app: verzoeken, fouten, duur (Application Insights). | Syslog plus een monitoringdashboard |
| **KQL** | De zoektaal voor logs in Azure. | SQL, maar voor logs |

## Identiteit en rechten

| Begrip | Uitleg | Ken je al |
|---|---|---|
| **Entra ID** | De identiteitsdienst van Microsoft (vroeger Azure AD): gebruikers, groepen, app-registraties, login. | Active Directory in de cloud |
| **Authenticatie** | Bewijzen wie je bent (inloggen). | Gebruikersnaam + wachtwoord + MFA |
| **Autorisatie** | Bepalen wat je mag, nadat bekend is wie je bent. | Bestandsrechten |
| **RBAC** | *Role-based access control*: rechten hangen aan een rol, mensen of apps krijgen een rol. Drie delen: **wie** (principal), **welke rol**, **op welke scope**. | AD-groepen met NTFS-rechten |
| **Scope** | Waar een rol geldt: abonnement, resourcegroep of één resource. Hoe kleiner, hoe beter. | Rechten op een map vs. de hele schijf |
| **Least privilege** | Iedereen krijgt alleen de rechten die nodig zijn, niet meer. | Geen domain admin voor de stagiair |
| **Managed identity** | Een identiteit voor een app in Azure. Azure regelt het inloggen; er is geen wachtwoord of sleutel die kan lekken. | Een serviceaccount zonder wachtwoord |
| **App-registratie** | De registratie van je dashboard in Entra ID, zodat mensen er met hun account op kunnen inloggen. Hier maak je ook **app-rollen** (lezer, beheerder). | Een applicatie die je aan AD koppelt |
| **Easy Auth** | De ingebouwde login van Container Apps. Niemand komt bij je app zonder in te loggen. | Een reverse proxy die eerst om login vraagt |
| **IDOR** | Iemand verandert een id in de URL en ziet data van een ander, omdat de server niet controleert of het van hem is. | Een klassieke webkwetsbaarheid uit de OWASP Top 10 |
| **MFA** | Inloggen met iets wat je weet (wachtwoord) én iets wat je hebt (telefoon, sleutel). | Een pinpas: pas + pincode |
| **Passkey** | Inloggen met een sleutel op je telefoon of laptop in plaats van een wachtwoord. Werkt alleen op de echte website, dus phishing krijgt niets. | Een sleutel die alleen in jouw eigen voordeur past |
| **Global Administrator** | De hoogste rol in Entra ID: mag alles in de tenant, ook zichzelf alle Azure-rechten geven. Bij klanten: zo weinig mogelijk mensen, apart account, alleen tijdelijk. | Domain admin |
| **PIM** | *Privileged Identity Management*: een beheerrol tijdelijk aanzetten als je hem nodig hebt, met een reden; daarna valt hij vanzelf af. | `sudo` in plaats van altijd als root werken |
| **OIDC / federated credential** | GitHub geeft je workflow een kortlevend token ("ik ben repo X, branch main"); Azure vertrouwt precies dat. Geen wachtwoord dat kan lekken. | Een badge die alleen vandaag en alleen voor deze deur werkt |
| **API** | Het loket waar een programma iets vraagt aan een ander programma, over het netwerk. Adres = endpoint; `GET` leest, `POST`/`PUT`/`DELETE` veranderen iets. Skill `koppelingen`. | Een functie aanroepen, maar dan bij iemand anders |
| **Token (inloggen)** | Het bewijs dat je bent ingelogd, dat je bij elk verzoek meestuurt. Wie het heeft, kan ermee doen wat erop staat; verloopt meestal na een uur. Net zo geheim als een wachtwoord. | Een polsbandje op een festival |
| **Scope (token)** | Wat je met een token mag, bijvoorbeeld `Mail.Read`. Hoe minder, hoe kleiner de schade als het lekt. (Niet hetzelfde als de scope van een Azure-rol.) | De rechten op een sleutelbos |
| **API-sleutel** | Een token dat niet verloopt en niet weet wie je bent. Lekt hij, dan werkt hij tot iemand hem intrekt. Daarom gebruiken we managed identity en OIDC. | Een loper die je niet terugkrijgt |

## Data en regels

| Begrip | Uitleg | Ken je al |
|---|---|---|
| **Persoonsgegevens (PII)** | Alles waarmee je een persoon kunt herkennen: naam, e-mail, telefoon, IP, BSN, combinaties. | - |
| **AVG (GDPR)** | De Europese privacywet. Kern: alleen gegevens met een doel, zo min mogelijk, niet langer dan nodig, goed beveiligd, in de EU. | - |
| **Dataclassificatie** | Elke data-soort een label geven: openbaar, intern, vertrouwelijk, geheim. Het label bepaalt wat ermee mag. | Vertrouwelijkheidsniveaus |
| **Data-governance** | De afspraken over data: wat je hebt, waarom, wie erbij mag, hoe lang je het bewaart, waar het heen gaat. | Een beleid, maar voor data |
| **Data-register** | De lijst in `besluiten.md` met elke databron en de afspraken erover. | Een asset-inventaris |
| **Doelbinding / minimalisatie** | Data alleen gebruiken voor het afgesproken doel, en alleen de velden die nodig zijn. | `SELECT *` vermijden |
| **Bewaartermijn** | Hoe lang data mag blijven staan; daarna weg. | Logrotatie |
| **DPIA** | Een verplichte risicoanalyse vóór een verwerking van persoonsgegevens met hoog risico. | Een risicoanalyse |
| **EU AI Act** | De Europese wet voor AI. Deelt AI-toepassingen in risiconiveaus in; hoe hoger, hoe strenger. Voor een samenvatting in een dashboard: laat zien dat het AI is. | - |
| **Governance** | Afspraken over hoe je bouwt en beslist, en dat je kunt laten zien dat je je eraan houdt. | Change management |
| **Observability** | Kunnen zien wat je app in productie doet, via logs, metrics en traces. | Monitoring |
| **Correlatie-id** | Een uniek nummer per verzoek, zodat je alle logregels van één verzoek terugvindt. | Een ticketnummer |

## Werkwijze

| Begrip | Uitleg | Ken je al |
|---|---|---|
| **Grillen** | Je plan laten ondervragen tot alle keuzes vastliggen. | Requirements-analyse |
| **TDD / test eerst** | Eerst een test die faalt, dan de code die hem laat slagen. | Unit tests |
| **Nepdata** | Verzonnen data die op echte data lijkt. | Testdata |
| **Geheim / secret** | Wachtwoord, sleutel, token. Hoort nooit in code. | - |
| **Pull request (PR)** | Een voorstel om je wijziging in `main` te zetten, met controle vooraf. | Code review |
| **CI / GitHub Actions** | Automatische controles bij elke push: tests, geheimen-scan, audit. | Een build-server |
| **Git-hook** | Een script dat Git zelf draait vóór een commit of push. Bij ons: geheimen-scan, geen push naar main, tests groen. Wat de hook tegenhoudt, komt nooit op GitHub. | Een controle bij de uitgang |
| **Supply chain** | Alle code van anderen waar jouw app op draait (packages, GitHub Actions, images). Een aanval daarop raakt iedereen die het gebruikt. | Een besmette USB-stick van de leverancier |
