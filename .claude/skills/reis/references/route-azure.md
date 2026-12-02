# Route azure (standaard): bouwen in Azure, je eigen werk makkelijker maken

De standaardroute van SafeCoding, voor beheerders die met Azure en Microsoft 365 werken. Je schrijft geen app; je leert
met de Azure CLI, Bicep en een AI-maat **veilig** bouwen in je eigen resourcegroep, en je
maakt je dagelijkse werk sneller: minder klikken, minder fouten, meer overzicht.

- **Waar:** je eigen resourcegroep in de dev-tenant **devtenant.onmicrosoft.com** ("Mijn
  route en Azure-omgeving" in
  `voortgang.md`). Daar mag je klooien; daarbuiten raak je niets aan.
- **Wat niet:** met deze route werk je niet aan de code van de productrepo's van je MSP.
- **Wie typt:** jij. De AI legt uit, schrijft mee aan scripts en Bicep, en kijkt mee.
  Inloggen (`az login` via de browser) en leescommando's om te controleren mag de AI zelf
  doen. Loopt iets vast: [`problemen.md`](problemen.md).
  Guardrail-commando's (rollen, budget, NSG, policies weghalen of uitzonderen) typ je zelf;
  de guardrails houden de AI daar tegen, en dat is precies de bedoeling. Een policy *toevoegen*
  mag de AI na jouw "ja", maar de eerste keer plak je ook dat zelf.
- **Naslag:** skill `azure-veilig` (alle regels), `koppelingen` (API's, tools, MCP-servers,
  tokens).

Deze lijst staat standaard in `voortgang.md` (uit `starter/voortgang.md`):

```
- [ ] 0. Kennismaking
- [ ] 1. Werken met een AI-programmeermaat
- [ ] 2. Je eigen repo, veilig opgezet (voor je scripts en Bicep)
- [ ] A1. Je eigen playground inrichten
- [ ] A2. Rechten: wie en wat mag wat
- [ ] A3. Netwerk: NSG's, peering en load balancers
- [ ] A4. Geheimen en data: Key Vault en storage
- [ ] A5. Logging en meldingen
- [ ] A6. Bicep en what-if
- [ ] A7. Je eigen werk makkelijker maken
- [ ] A8. Opleveren en opruimen
```

Hoofdstuk 0, 1 en 2 staan in [`start.md`](start.md). Bij 2 is je repo voor scripts, Bicep en
notities; de guardrails, de hooks en de geheimen-scan gelden net zo.

**Deze route is voor vakmensen.** Ga ervan uit dat de leerling zijn vak kent, tenzij het
profiel anders zegt. Per hoofdstuk:
- Iedereen doet elk hoofdstuk helemaal, in volgorde, ook ervaren beheerders: uitleg,
  doen, samen controleren, checkvragen. Niets wordt overgeslagen.
- Onderwerp **ervaren**: zelfde inhoud, minder woorden; elk punt uit de uitleg komt aan
  bod. Weg mogen alleen vergelijkingen en uitleg van vakwoorden die hij dagelijks
  gebruikt. Wat SafeCoding nieuw leert (de guardrails, de AI laten meeschrijven, dry run,
  `what-if` lezen) leg je altijd helemaal uit.
- Onderwerp **basis** of **nieuw**: de volledige vorm uit skill `reis` (waar we
  zijn, uitleg, doen, samen controleren, checkvragen).
- Wat bijna altijd nieuw is, ook voor ervaren beheerders: werken met een AI die zelf
  commando's uitvoert. Daar besteed je wél aandacht aan: wat de guardrails doen, wanneer je
  "ja" zegt, en hoe je leest wat de AI voorstelt.
- Zet in "Wat de AI over mij leert" na elk hoofdstuk wat je over zijn niveau leerde, en
  stel het tempo bij.

---

## A1 — Je eigen playground inrichten

**Leerdoel:** een eigen resourcegroep met guardrails die jou beschermen als je je vergist.

**Doen** (skill `azure-veilig`, sectie 1, 6, 9 en 10)
0. **Inloggen in de dev-tenant.** De AI mag dit zelf starten: eenmalig
   `az config set core.enable_broker_on_windows=false` (inloggen in de browser), dan
   `az login --tenant devtenant.onmicrosoft.com` (de browser opent, hij kiest zijn account), dan
   `az account show --query "{tenant:tenantDefaultDomain, abonnement:name}" -o table`. Staat
   er niet devtenant.onmicrosoft.com: niet verder, opnieuw inloggen. Leg uit waarom: in de
   verkeerde tenant maak je iets aan bij je eigen MSP of bij een klant.
1. Resourcegroep met tags, in een EU-regio, met een naam volgens het patroon
   (`rg-<naam>-dev-<regio>-001`).
2. Policies op je resourcegroep: "Allowed locations" (alleen EU) en "Require a tag on
   resources". **De eerste keer plak je het commando zelf in je terminal**, nadat de AI
   per onderdeel heeft uitgelegd wat het doet; na dit hoofdstuk mag de AI een guardrail
   toevoegen na jouw "ja". Daarna proberen iets in `eastus` aan te maken: lees de
   weigering.
3. Een Log Analytics-workspace met dagplafond en 30 dagen bewaren.
4. Een budget op je resourcegroep met meldingen bij 50% en 80% (Cost Management →
   Budgets).
5. `az policy state summarize -g <rg>`: wat zegt Azure over je eigen groep?

**Checkvragen**
1. Een policy en een budget: welke houdt iets tegen, welke waarschuwt alleen?
2. Waarom zet je de policy op je resourcegroep en niet op het hele abonnement?

## A2 — Rechten: wie en wat mag wat

**Doen** (skill `rbac`, `azure-veilig` sectie 2)
1. `az role assignment list -g <rg> --include-inherited -o table`: wie heeft hier rechten,
   en waar komen ze vandaan?
2. Een user-assigned managed identity (`id-…`) met één datarol op één resource.
3. Uitleggen: gedelegeerde versus application-rechten op Microsoft Graph.

**Checkvragen**
1. Waarom krijgt een app nooit `Owner`?
2. Wat is het verschil tussen de scope van een rol en de scope van een token?

## A3 — Netwerk: NSG's, peering en load balancers

**Doen** (skill `azure-veilig`, sectie 4)
1. VNet met twee subnetten (`snet-web`, `snet-data`), op elk een NSG.
2. **Een poort veilig openzetten**, zoals bij een klantverzoek: de regel als Bicep, eerst
   `what-if`, laat de AI de regel reviewen (geen `*`, geen `Any`, een service tag of ASG
   waar het kan), dan uitrollen, testen, en de regel weer weghalen.
3. VNet flow logs aanzetten naar je workspace, en één keer bekijken wat erin staat.
4. **Peering (hub-spoke).** Een tweede VNet (`vnet-<naam>-hub-…`) met een adresruimte die
   niet overlapt. Peer beide kanten, controleer `Connected`. Laat zien dat een NSG-regel met
   `VirtualNetwork` nu ook de hub binnenlaat, en maak hem specifiek. Bonus: een derde VNet
   aan de hub en laat zien dat de twee spokes elkaar níet zien (niet transitief).
5. **Interne load balancer.** Een Standard `lbi-` voor `snet-web` met een health probe.
   Zet de NSG-regel voor `AzureLoadBalancer` er eerst níet in en kijk wat de probe doet;
   daarna wel. Geen publiek IP, geen inbound-NAT naar RDP/SSH.
6. **Uitgaand.** Kijk of je subnetten private zijn (`az network vnet subnet show --query
   defaultOutboundAccess`) en hoe je VM's naar buiten gaan. Leg uit waarom een NAT Gateway
   beter is dan default outbound access. (Een NAT Gateway kost geld: alleen bekijken, of
   maken en na de oefening weer weghalen.)
7. **Opruimen**: peering, load balancer en eventuele publieke IP's weg (A8 controleert het).

**Checkvragen**
1. Waarom nooit 3389 of 22 vanaf internet, en wat gebruik je in plaats daarvan?
2. Wat is het voordeel van een ASG boven een lijst IP-adressen?
3. Spoke A en spoke B zijn allebei gepeerd met de hub. Kan A bij B? Waarom niet, en wat
   is er nodig als het wél moet?
4. Waarom komt er bij een Standard load balancer zonder NSG niets binnen, en welke regel
   heeft de health probe nodig?

## A4 — Geheimen en data: Key Vault en storage

**Doen** (skill `azure-veilig`, sectie 3 en 5)
1. Key Vault met RBAC, purge protection en publiek dicht; één geheim erin; de managed
   identity uit A2 mag alleen dat lezen.
2. Storage account zonder shared key, zonder publieke blobs, TLS 1.2.
3. Controleren met de `show`-commando's uit sectie 11.

**Checkvragen**
1. Waarom werken SAS-links niet meer als shared key uit staat, en is dat erg?
2. Wat beschermt purge protection, en waarom twijfel je daarover in een playground?

## A5 — Logging en meldingen

**Doen** (skill `azure-veilig`, sectie 6)
1. Diagnostic settings (`audit`) op je Key Vault en storage naar je workspace.
2. Een KQL-query: wie las het geheim, en wanneer?
3. Een melding op "roltoewijzing gemaakt" of "NSG-regel gewijzigd" in je resourcegroep.

**Checkvragen**
1. Welke drie lagen logging zijn er, en welke vragen beantwoordt elke laag?
2. Wat zet je nooit in een log?

## A6 — Bicep en what-if

**Doen** (skill `azure-veilig`, sectie 7)
1. Zet wat je in A1-A5 met de hand maakte in één `main.bicep`, met veilige standaarden.
2. `what-if` tegen je bestaande groep: zie je "geen wijzigingen"? Zo niet, waarom niet?
3. Probeer een Azure Verified Module voor één resource.

**Checkvragen**
1. Wat lees je in een `what-if` voordat je "ja" zegt?
2. Waarom horen geheimen niet in een Bicep-parameterbestand?

## A7 — Je eigen werk makkelijker maken

**Leerdoel:** één klus die je vaak doet, sneller en met minder fouten, met een script dat
eerst een dry run doet. Kies er samen met de AI één die past bij je profiel ("Focus", "Waarom ik
dit doe", "Wat de AI over mij leert"). De focus komt uit hoofdstuk 0; is er een
PSA-MCP ("Jouw MSP" in `CLAUDE.md`), kijk dan vóór je kiest nog eens in je tickets en
projecttaken wat er nu het vaakst terugkomt. Altijd in de dev-tenant, met oefenobjecten die
beginnen met `oefen-`.

| Werk dat vaak terugkomt | Oefening |
|---|---|
| VM's aanmaken, opzeggen, poorten openzetten (consultancy, migraties) | **VM-inventaris en opruimen**: `az vm list` naar een tabel met kosten en ontbrekende tags; een opruimscript dat standaard alleen laat zien wat het zou doen (`--dry-run`), en pas met een vlag `az vm deallocate` doet. |
| Migraties en herstel (infrastructuur) | **Migratiecheck en hersteltest**: VM uitrollen, back-up aanzetten (`az backup protection enable-for-vm`), een herstel naar een nieuwe VM, en een script dat vóór en na vergelijkt (status, schijven, back-up). |
| Firewall- en poortverzoeken (netwerk) | **Poortverzoek als code**: het verzoek wordt een Bicep-wijziging met `what-if` en een review door de AI; na afloop weer weg. (Zie A3.) |
| Beveiligingsmeldingen en kwetsbaarheden (security) | **Meldingen sorteren**: exporteer meldingen of bevindingen (Defender for Cloud-aanbevelingen van je eigen groep: `az security assessment list`) en laat de AI ze groeperen op ernst en oorzaak, zonder klantnamen of persoonsgegevens in de prompt. |
| Gebruikers, groepen, uitrol naar een groep (M365/identiteit) | **Groep vullen vanuit CSV**: `az ad group member add` voor een `oefen-`groep, met dry run, logbestand, en een CSV met een fout (dubbele of onbekende gebruiker) die het script netjes afvangt. |
| Overzichten voor klantgesprekken (TAM/vCIO) | **Overzicht met Graph, alleen lezen**: gasten, licenties en inactieve accounts in de dev-tenant naar CSV (`az rest --method get` op Microsoft Graph, smalle rechten), en daarna een conceptsamenvatting door de AI, zonder geheimen of persoonsgegevens in de prompt. |

**Samen controleren:** werkt de dry run, vangt het script fouten af, staat er niets
geheims in het script of de log, en zou je dit bij een klant durven draaien (skill
`azure-veilig`, sectie 12)?

**Checkvragen**
1. Waarom begint elk script met een dry run?
2. Welke rechten had je script nodig, en had het met minder gekund?
3. Hoeveel tijd scheelt dit je per maand? (Wees eerlijk; schrijf het op in je notities.)

## A8 — Opleveren en opruimen

**Doen**
1. De controle uit skill `azure-veilig`, sectie 11, op je hele resourcegroep.
2. Opruimen wat weg kan: eerst `az resource list`, dan verwijderen wat je zelf maakte.
3. In vijf minuten aan een collega uitleggen wat je bouwde, waarom het veilig is, en wat
   het je oplevert.
