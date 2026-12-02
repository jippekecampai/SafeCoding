---
name: azure-veilig
description: Veilig bouwen in Azure met de Azure CLI, in elke omgeving - naamgeving en tags, identiteit en tokens (managed identity, geen sleutels), geheimen in Key Vault, netwerk en NSG's, VNet-peering, load balancers en uitgaand verkeer (NAT Gateway), data en storage, logging (diagnostic settings, activiteitenlog, flow logs), Bicep met what-if, uitrollen, Defender en policies, kosten, en de controle voor oplevering. Gebruik bij elk az-commando dat iets aanmaakt of wijzigt, bij het inrichten van een eigen playground, en bij "is dit veilig in Azure".
---

# Veilig bouwen in Azure

Deze skill geldt voor elke Azure-omgeving: de playground van de leerling, een eigen resourcegroep in
de dev-tenant, en later bij klanten. Wat specifiek is voor de playground (namen, policies,
budget) staat in skill `azure-playground`. Rechten in detail: skill `rbac`. AI-modellen:
skill `foundry-veilig`. API's, tools en tokens in gewone taal: skill `koppelingen`.

Feiten gecontroleerd op Microsoft Learn op 30-11-2026. Twijfel je of iets nog klopt (een
optie, een datum, een prijs): zoek het op Microsoft Learn op en zeg dat je dat deed.

## Werkwijze

- **Waar je bouwt.** Alleen in je eigen resourcegroep, uit "Mijn route en Azure-omgeving" in
  `voortgang.md` (tenant, abonnement, resourcegroep, regio). Staat dat er niet: eerst
  vragen. Namen als `rg-playground-sam` in de skills zijn voorbeelden;
  gebruik die van de leerling.
- **Wat je bouwt.** Infrastructuur met de Azure CLI (`az`) en Bicep. Met deze gids werk je
  niet aan de code van de productrepo's van je MSP (zoals het portaal): die hebben hun eigen
  eigenaars en hun eigen werkwijze. Vraagt de leerling dat, zeg dan dat dat buiten deze
  gids valt.
- **Wie typt.** De eerste keer voert de leerling een commando zelf uit; daarna mag jij het,
  na zijn "ja", met eerst het commando en wat het doet en kost. Raakt het een guardrail
  (rol, budget, NSG, sleutels, een policy weghalen of uitzonderen), dan houden de guardrails jou
  tegen en typt de leerling het zelf, nadat hij het snapt. Een policy *toevoegen* mag jij
  wel (sectie 9). Skill `agent-veiligheid`.
- **Eerst kijken, dan wijzigen.** Elke wijziging begint met een leescommando (`show`,
  `list`) of met `what-if`. Na de wijziging: weer kijken of het klopt.

## 1. Naamgeving en tags

Patroon van het Cloud Adoption Framework (CAF):
`<type>-<werk>-<omgeving>-<regio>-<volgnummer>`, bijvoorbeeld `rg-dashboard-dev-swc-001`,
`vnet-dashboard-dev-swc-001`. Een naam kun je na het aanmaken meestal niet meer wijzigen;
wat kan veranderen (eigenaar, kostenplaats) zet je in een tag.

| Resource | Afkorting | | Resource | Afkorting |
|---|---|---|---|---|
| Resourcegroep | `rg` | | Log Analytics-workspace | `log` |
| Virtual network | `vnet` | | Application Insights | `appi` |
| Subnet | `snet` | | Container App | `ca` |
| NSG | `nsg` | | Container Apps-omgeving | `cae` |
| ASG | `asg` | | Container registry | `cr` |
| Key Vault | `kv` | | Foundry (AI Services) | `aif` |
| Storage account | `st` | | Managed identity | `id` |
| Private endpoint | `pep` | | Web app / App Service-plan | `app` / `asp` |
| Function app | `func` | | SQL-server / -database | `sql` / `sqldb` |
| Bastion | `bas` | | Load balancer (intern / extern) | `lbi` / `lbe` |
| Publiek IP | `pip` | | NAT Gateway | `ng` |
| VNet-peering | `peer` | | Application Gateway | `agw` |

Bijzondere regels (wereldwijd uniek, dus vaak met een stukje willekeur erachter):
- **Storage account**: 3-24 tekens, alleen kleine letters en cijfers, geen koppeltekens
  (`stdashboarddev001`).
- **Key Vault**: 3-24 tekens, letters, cijfers en koppeltekens; begint met een letter.
- **Container registry**: 5-50 tekens, alleen letters en cijfers (`crdashboarddev001`).

Tags op elke resource: `eigenaar`, `project`, `omgeving` (`dev`/`prod`), `data` (hoogste
dataklasse, skill `data-governance`). Afdwingen kan met de ingebouwde policy "Require a
tag on resources" (sectie 9).

Bronnen: [naamgeving](https://learn.microsoft.com/azure/cloud-adoption-framework/ready/azure-best-practices/resource-naming),
[afkortingen](https://learn.microsoft.com/azure/cloud-adoption-framework/ready/azure-best-practices/resource-abbreviations),
[naamregels](https://learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules).

## 2. Identiteit en tokens

- **Geen sleutels.** Een app praat met andere Azure-diensten via een **managed identity**:
  Azure geeft de app een eigen identiteit, zonder wachtwoord dat kan lekken. Zet lokale
  sleutels uit waar het kan: `disableLocalAuth: true` op AI Services (Foundry) en
  Application Insights. (Let op: bij Application Insights werkt de browser-SDK dan niet
  meer.)
- **Kleinste rol, kleinste scope.** Een rol op die ene resource, niet op de resourcegroep;
  een datarol (`Storage Blob Data Reader`) in plaats van `Contributor`. Nooit `Owner` of
  `User Access Administrator` aan een app. Details: skill `rbac`.
- **Uitrollen zonder geheim**: GitHub Actions met OIDC. Een *federated credential* op de
  app-registratie vertrouwt alleen één bron, bijvoorbeeld
  `repo:<org>/<repo>:ref:refs/heads/main` of `repo:<org>/<repo>:environment:<naam>`
  (issuer `https://token.actions.githubusercontent.com`, audience
  `api://AzureADTokenExchange`).
- **Microsoft Graph**: *gedelegeerde* rechten werken namens de ingelogde gebruiker (die
  ziet nooit meer dan zelf); *application*-rechten werken zonder gebruiker, op de hele
  tenant. Application-rechten (`Mail.Read`, `User.Read.All`) zijn een tenantbrede sleutel:
  alleen met een goede reden en toestemming van de eigenaar van de tenant.
- **Tokens zie je niet.** De guardrails blokkeren `az account get-access-token` en het ophalen
  van sleutels. De SDK haalt zelf een token met `DefaultAzureCredential`; jij hoeft het
  nooit in handen te hebben.

## 3. Geheimen: Key Vault

Heb je toch een geheim (een sleutel van een externe dienst): in Key Vault, nooit in code,
`.env` op de server of app-instellingen.

```bash
az keyvault create -g <rg> -n kv-<werk>-dev-001 -l <regio> \
  --enable-rbac-authorization true \
  --enable-purge-protection true \
  --public-network-access Disabled
```

- **RBAC** in plaats van access policies (sinds API-versie 2026-02-01 en in `az keyvault
  create` de standaard). Rechten: `Key Vault Secrets User` voor de app, alleen op die vault.
- **Soft delete** staat altijd aan (7-90 dagen, standaard 90; vast bij aanmaken).
  **Purge protection** is onomkeerbaar: niemand kan dan een verwijderd geheim definitief
  weggooien binnen de bewaartijd. Goed voor productie; bedenk het in een playground even.
- De app leest het geheim via een Key Vault-referentie met zijn managed identity.

Bronnen: [Key Vault RBAC](https://learn.microsoft.com/azure/key-vault/general/access-control-default),
[soft delete](https://learn.microsoft.com/azure/key-vault/general/soft-delete-overview).

## 4. Netwerk en NSG's

Een **NSG** is de firewall op een subnet of netwerkkaart. Uitgangspunt: alles dicht, en
alleen open wat aantoonbaar nodig is.

- **Elk subnet een NSG.** Inkomend alleen wat de app nodig heeft (meestal 443), met een
  duidelijke naam en beschrijving per regel.
- **Nooit RDP (3389) of SSH (22) open vanaf internet** (`*` of `0.0.0.0/0`). Beheer via
  **Azure Bastion** (RDP/SSH via de browser, de VM heeft geen publiek IP) of
  **just-in-time-toegang** van Defender for Cloud (poort alleen open op aanvraag, even;
  vraagt Defender for Servers Plan 2).
- **Service tags** (`Storage`, `AzureLoadBalancer`, `AzureCloud`) in plaats van lijsten
  met IP-adressen: Microsoft houdt ze bij. **ASG's** groeperen servers op rol (`asg-web`,
  `asg-db`), zodat een regel "web mag naar db op 1433" blijft kloppen als er servers
  bijkomen.
- **Publiek dicht waar het kan**: `--public-network-access Disabled` en een **private
  endpoint** (`pep-…`) voor Key Vault, storage en databases.
- **Kijken voor je wijzigt:**
  ```bash
  az network nsg rule list -g <rg> --nsg-name <nsg> -o table
  az network nsg list -g <rg> --query "[].{nsg:name, subnetten:subnets[].id}" -o json
  ```
- **Flow logs** laten zien welk verkeer er echt was. NSG-flow logs kun je sinds
  30-06-2025 niet meer nieuw aanmaken (ze stoppen op 30-09-2027); gebruik **VNet flow
  logs**:
  ```bash
  az network watcher flow-log create -g <rg> -l <regio> -n fl-<werk>-dev-001 \
    --vnet <vnet> --storage-account <st> --workspace <log>
  ```
  Opslag kost geld: zet een bewaartermijn.

### VNet-peering

Peering koppelt twee VNets alsof ze één netwerk zijn. Handig (hub-spoke), maar elke
peering is ook een nieuwe route voor een aanvaller.
- **Twee kanten.** Je maakt de peering vanuit **beide** VNets; pas dan staat hij op
  `Connected`. Eén kant (`Initiated`) of een verwijderde kant (`Disconnected`) werkt niet.
- **Geen overlap.** Adresruimtes mogen niet overlappen; plan ze vooraf (bijvoorbeeld
  `10.10.0.0/16` hub, `10.11.0.0/16` spoke).
- **Niet transitief.** Spoke A ↔ hub ↔ spoke B betekent níet dat A bij B kan. Dat gaat alleen
  via een firewall of NVA in de hub met routes (UDR) en "allow forwarded traffic".
- **Standaard uit, zo laten tenzij nodig:** `--allow-forwarded-traffic`,
  `--allow-gateway-transit`, `--use-remote-gateways`. Zet ze alleen aan met een reden.
- **NSG's blijven gelden**, en de service tag `VirtualNetwork` omvat ook het gepeerde VNet:
  een regel "VirtualNetwork mag alles" opent dus ook voor de buren. Wees specifiek.
- Verkeer over een peering kost per GB.
  ```bash
  az network vnet peering create -g <rg> -n peer-hub-naar-spoke --vnet-name <vnet-hub> \
    --remote-vnet <vnet-spoke> --allow-vnet-access true
  az network vnet peering create -g <rg> -n peer-spoke-naar-hub --vnet-name <vnet-spoke> \
    --remote-vnet <vnet-hub> --allow-vnet-access true
  az network vnet peering show -g <rg> --vnet-name <vnet-hub> -n peer-hub-naar-spoke --query peeringState
  ```

### Load balancers

- **Alleen Standard.** Basic is uitgefaseerd (30-09-2025). Standard is *secure by default*:
  inkomend is dicht tot een NSG het toestaat; zonder NSG op het subnet of de NIC komt er
  niets door.
- **Intern (`lbi-`) waar het kan**, met een privé frontend-IP. Extern (`lbe-`, met een
  `pip-`) alleen als het echt van internet bereikbaar moet zijn; dan DDoS-bescherming
  overwegen en alleen de nodige poort.
- **Health probe**: sta in de NSG de service tag `AzureLoadBalancer` toe, anders ziet de
  load balancer alle backends als ongezond.
- **Webverkeer (HTTP/HTTPS)** met inspectie: Application Gateway met WAF of Front Door in
  plaats van een kale layer-4 load balancer.
- **Geen RDP/SSH via een inbound-NAT-regel** naar internet: gebruik Bastion.

### Uitgaand verkeer

Een VM zonder expliciete uitgaande route kreeg vroeger vanzelf een publiek IP van Microsoft
(*default outbound access*). Nieuwe VNets (API-versies van na 31-03-2026) krijgen standaard
**private subnetten**: zonder expliciete route geen internet, ook geen Windows Update.
Kies bewust: **NAT Gateway** (`ng-`, aanbevolen), uitgaande regels op een Standard load
balancer, of een publiek IP op de VM. Uitgaand naar internet controleren: Azure Firewall
met een route (UDR) `0.0.0.0/0`.

Bronnen: [beheertoegang](https://learn.microsoft.com/azure/networking/design-guide/developer-admin-access),
[ASG's](https://learn.microsoft.com/azure/networking/design-guide/network-application-security-groups),
[VNet flow logs](https://learn.microsoft.com/azure/network-watcher/vnet-flow-logs-manage),
[peering](https://learn.microsoft.com/azure/virtual-network/virtual-network-manage-peering),
[peering-problemen](https://learn.microsoft.com/troubleshoot/azure/virtual-network/virtual-network-troubleshoot-peering-issues),
[load balancer beveiligen](https://learn.microsoft.com/azure/load-balancer/secure-load-balancer),
[default outbound access](https://learn.microsoft.com/azure/virtual-network/ip-services/default-outbound-access).

## 5. Data en storage

- **Alleen EU-regio's** (bijvoorbeeld `westeurope`, `swedencentral`); AI-deployments niet
  op `Global*` (skill `foundry-veilig`).
- Storage account veilig:
  ```bash
  az storage account update -g <rg> -n <st> \
    --allow-shared-key-access false \
    --allow-blob-public-access false \
    --min-tls-version TLS1_2
  ```
  Zonder shared key werken ook SAS-links niet meer: toegang loopt via Entra ID en rollen.
  TLS 1.2 is het minimum dat je instelt; 1.3 wordt ondersteund maar kun je niet afdwingen.
- **Back-up en verwijderen**: soft delete voor blobs en containers aan; voor databases
  de bewaartermijn van back-ups nagaan.
- **Persoonsgegevens**: eerst skill `data-governance`.

Bronnen: [shared key uit](https://learn.microsoft.com/azure/storage/common/shared-key-authorization-prevent),
[anoniem lezen uit](https://learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent),
[minimum TLS](https://learn.microsoft.com/azure/storage/common/transport-layer-security-configure-minimum-version).

## 6. Logging: zien wat er gebeurt

Drie lagen, alle drie naar één Log Analytics-workspace (`log-…`) met een dagplafond en een
bewaartermijn:

| Laag | Wat het laat zien | Hoe |
|---|---|---|
| **Activiteitenlog** (abonnement) | Wie heeft wat aangemaakt, gewijzigd, verwijderd; rollen, policies | `az monitor diagnostic-settings subscription create` (vraagt rechten op het abonnement) |
| **Resource-logs** (per resource) | Wat er in de resource gebeurt: wie las een geheim, welke verzoeken | Diagnostic settings, categoriegroep `audit` of `allLogs` |
| **App-logs** | Wat je app doet | Application Insights, skill `observability` |

```bash
az monitor diagnostic-settings create -n diag-log \
  --resource <resource-id> --workspace <log-workspace-id> \
  --logs '[{"categoryGroup":"audit","enabled":true}]'
```

- Begin met `audit`; `allLogs` is vollediger maar duurder.
- Op schaal: de ingebouwde initiatieven "Enable audit category group resource logging for
  supported resources to Log Analytics" of "…allLogs…" (de toewijzing heeft een managed
  identity nodig).
- **Aanmeldlogs van Entra ID** naar Log Analytics vragen Entra ID P1 of P2.
- **Meldingen** op wat ertoe doet: een rol toegewezen, een policy gewijzigd, een NSG-regel
  aangepast, een Key Vault-geheim gelezen door een onbekende.
- **Geen persoonsgegevens of geheimen in logs** (skill `pii-shield`).

Bronnen: [diagnostic settings](https://learn.microsoft.com/azure/azure-monitor/data-collection/diagnostic-settings),
[via policy](https://learn.microsoft.com/azure/azure-monitor/data-collection/diagnostic-settings-policy-built-in),
[Entra-logs](https://learn.microsoft.com/entra/identity/monitoring-health/howto-analyze-activity-logs-log-analytics).

## 7. Infrastructuur als code: Bicep

Klikken in de portal is prima om te leren; wat blijft, leg je vast in Bicep.

- **Altijd eerst `what-if`**, en lees het: wat wordt aangemaakt (`+`), gewijzigd (`~`),
  verwijderd (`-`)?
  ```bash
  az deployment group what-if -g <rg> --template-file main.bicep
  az deployment group create  -g <rg> --template-file main.bicep --confirm-with-what-if
  ```
- **Veilige standaarden in de template**: `disableLocalAuth: true`,
  `publicNetworkAccess: 'Disabled'`, `minimumTlsVersion: 'TLS1_2'`,
  `allowSharedKeyAccess: false`, managed identity, tags.
- **Azure Verified Modules** (`br/public:avm/...`): modules van Microsoft met goede
  standaarden. Liever zo'n module dan alles zelf. ([AVM](https://azure.github.io/Azure-Verified-Modules/))
- **PSRule for Azure** controleert Bicep op bekende fouten voordat je uitrolt.
  ([PSRule](https://azure.github.io/PSRule.Rules.Azure/))
- Geen geheimen in Bicep-parameters of -bestanden; gebruik een Key Vault-referentie.

## 8. Uitrollen

- Leren en proberen: met de CLI in je eigen resourcegroep, commando voor commando.
- Wat blijft: via een pipeline met OIDC, alleen vanaf `main`, pas als controles groen zijn
  (workflow `veiligheid`, skill `azure-playground` voor het recept).
- Na elke uitrol: de controle uit sectie 11.

## 9. Policies en Defender for Cloud

- **Policies** zijn de guardrails die altijd gelden, ook als iemand zich vergist.
  Ingebouwde die je vaak nodig hebt: "Allowed locations", "Allowed locations for resource
  groups", "Require a tag on resources", "Azure AI Services resources should have key
  access disabled (disable local authentication)". Opzoeken en toewijzen op je eigen
  resourcegroep:
  ```bash
  az policy definition list --query "[?displayName=='Allowed locations'].name" -o tsv
  az policy assignment create -n alleen-eu --scope <rg-id> --policy <naam-van-hierboven> \
    --params '{"listOfAllowedLocations":{"value":["westeurope","swedencentral"]}}'
  ```
  **Een guardrail toevoegen** (`az policy assignment create`, zonder identiteit) mag de AI
  doen, na het "ja" van de leerling. **De eerste keer plakt de leerling het zelf in de
  terminal** (hoofdstuk A1 nog open): zo leert hij lezen wat hij toewijst. Daarna mag de
  AI het, met eerst het commando en de uitleg.
  **Nooit door de AI**, ook niet na een "ja" (de guardrails houden het tegen): een toewijzing
  verwijderen of wijzigen, een uitzondering (*exemption*), een eigen definitie, een
  herstel-taak (*remediation*), en een toewijzing met een managed identity
  (`DeployIfNotExists`/`Modify`). Die maken de guardrail zwakker of geven de policy een rol,
  en dus nieuwe macht. Dat typt de leerling zelf, nadat hij het snapt.
- **Defender for Cloud**: de gratis *foundational CSPM* geeft een secure score en
  aanbevelingen. Kijk er wekelijks naar. Betaalde plannen (Defender CSPM, Defender for
  Servers) alleen na overleg over de kosten.

Bronnen: [ingebouwde policies](https://learn.microsoft.com/azure/governance/policy/samples/built-in-policies),
[CSPM](https://learn.microsoft.com/azure/defender-for-cloud/concept-cloud-security-posture-management).

## 10. Kosten

- Noem bij elke nieuwe resource de verwachte kosten per maand, en kies de goedkoopste
  variant die werkt (consumption, scale-to-zero, gratis niveau).
- Een **budget** op je resourcegroep (Cost Management → Budgets) met meldingen bij 50% en
  80%. Een budget waarschuwt alleen; het zet niets uit.
- Log Analytics met een dagplafond; flow logs en `allLogs` met een bewaartermijn.
- Opruimen wat je niet meer gebruikt (eerst `az resource list`, dan pas verwijderen).

## 11. Controle vóór oplevering

```bash
RG=<rg>
az resource list -g $RG --query "[].{naam:name, type:type, regio:location, tags:tags}" -o table
az role assignment list -g $RG --include-inherited -o table      # klopt elke rol?
az network nsg rule list -g $RG --nsg-name <nsg> -o table         # geen 22/3389 vanaf internet?
az keyvault show -g $RG -n <kv> --query "{rbac:properties.enableRbacAuthorization, publiek:properties.publicNetworkAccess, purge:properties.enablePurgeProtection}"
az storage account show -g $RG -n <st> --query "{sharedKey:allowSharedKeyAccess, publiekeBlobs:allowBlobPublicAccess, tls:minimumTlsVersion}"
az monitor diagnostic-settings list --resource <resource-id> -o table   # logging aan?
az policy state summarize -g $RG                                  # policy-overtredingen?
```

- [ ] Namen volgens het patroon, tags op alles
- [ ] Geen sleutels: managed identity, `disableLocalAuth`, geen shared key
- [ ] Rollen: kleinste rol op de kleinste scope
- [ ] Netwerk: NSG op elk subnet, geen 22/3389 vanaf internet, publiek dicht waar het kan
- [ ] Logging: activiteitenlog, audit-logs, meldingen
- [ ] Alleen EU-regio's, budget ingesteld, kosten genoemd
- [ ] Wat blijft staat in Bicep en loopt via de pipeline

## 12. Later bij klanten

- Werk via **GDAP** (Partner Center) of **Azure Lighthouse**, met de kleinste rol en
  **PIM** (rechten pas aanzetten als je ze nodig hebt, met reden en tijdslimiet). Nooit een
  vast Global Administrator- of Owner-account voor dagelijks werk.
- Een klant-tenant is geen playground: niets wijzigen zonder afspraak, wijzigingen vooraf
  laten zien (`what-if`), en vastleggen wat je deed.
- De AI krijgt nooit rechten in een klant-tenant; jij voert uit, de AI legt uit.
