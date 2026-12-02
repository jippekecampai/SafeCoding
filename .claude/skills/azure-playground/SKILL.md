---
name: azure-playground
description: Alles over de Azure-playground van de leerling - wat er al staat in rg-playground-sam, welke policies gelden, het budget, EU-regio's, de goedkoopste keuzes en hoe je een dashboard als Container App uitrolt met managed identity. Gebruik bij elke Azure-actie, az-commando, deploy, nieuwe resource, kostenvraag of een fout met RequestDisallowedByPolicy. Gebruik ook altijd bij elke wijziging aan policies, uitzonderingen, budget, rollen/rechten, NSG-regels, Foundry-sleutels of guardrail: dan geeft de agent eerst een waarschuwing.
---

# Azure-playground

## Wat er al staat

De dev-tenant (zie `CLAUDE.md`, "Jouw MSP"), abonnement **Azure subscription 1**, resourcegroep
**`rg-playground-sam`** (regio `swedencentral`). De leerling is daar **Owner**: hij mag
binnen deze resourcegroep alles aanmaken, wijzigen en rechten uitdelen. Buiten deze
resourcegroep niets.

| Resource | Naam | Wat het is | Kosten |
|---|---|---|---|
| Virtueel netwerk | `vnet-playground` (10.60.0.0/16) | Privénetwerk voor de containers | gratis |
| Subnet | `snet-containerapps` (10.60.0.0/23) | Gereserveerd voor de Container Apps-omgeving | gratis |
| NSG | `nsg-playground-containerapps` | Firewall op het subnet: alleen HTTPS (443) naar binnen, plus Azure-healthchecks; de rest geweigerd | gratis |
| Container Apps-omgeving | `cae-playground` | Hier draaien je containers. Alleen het Consumption-profiel: betalen per gebruik, nul als er niets draait | gratis zonder apps |
| Log Analytics | `log-playground` | Logs van de containers. Dagplafond 0,1 GB, 30 dagen bewaren | in de praktijk €0 tot een paar euro |
| AI Foundry | `aif-playground-sam` | AI-modellen. **API-sleutels staan uit**: alleen inloggen met Entra ID of managed identity | alleen per gebruikt token |
| Foundry-project | `dashboard-playground` | Je werkplek in de Foundry-portal | gratis |
| Model | `gpt-4.1-mini` (Standard, Sweden Central) | Klein, goedkoop model; data blijft in Zweden | per token, zie skill `foundry-veilig` |
| Guardrail | `guardrail-strikt` | Content-filter: blokkeert haat, geweld, seks, zelfbeschadiging (vanaf laag niveau), jailbreaks, prompt-injectie via documenten, beschermd materiaal en scheldwoorden | gratis |

Foundry-endpoint: `https://pp-playground-sam.cognitiveservices.azure.com/`

Waarom heet het endpoint `pp-playground-sam` en de resource `aif-playground-sam`?
Een Foundry-resource heeft twee namen: de **resourcenaam** (zoals je hem in de portal en
in `az`-commando's ziet) en het **subdomein** (custom subdomain) dat in de URL komt. Dat
subdomein is nodig om met Entra ID in te loggen in plaats van met een sleutel, en het
werd bij het aanmaken apart gekozen. Het is één en dezelfde resource. Zelf controleren:
```bash
az cognitiveservices account show -g rg-playground-sam -n aif-playground-sam \
  --query "{subdomein:properties.customSubDomainName, endpoint:properties.endpoint}" -o table
```
Portal: https://ai.azure.com → project `dashboard-playground`.

## Budget

- **€50 per maand** voor deze resourcegroep. Bij **50% (€25)** en **80% (€40)** krijgen
  De leerling en zijn begeleider een mail.
- Een budget **waarschuwt alleen**; het zet niets uit. Kosten komen met een paar uur
  vertraging binnen.
- Wat wél een harde grens is: de policies (geen dure diensten, kleine VM's, maximaal 50K
  tokens per minuut op het model) en `--max-replicas 1` op de Container App. Reken zelf
  na wat het ergste geval is: een lus die het model 24 uur per dag op 50K tokens per
  minuut laat draaien, kost bij `gpt-4.1-mini` honderden euro's per maand, ruim boven het
  budget. Daarom: altijd `max_tokens`, een limiet per gebruiker, maximaal 2 retries
  (skill `orchestratie-en-context`), en bij de eerste budgetmail meteen kijken.
- Zelf kijken: Azure-portal → Cost Management → Kostenanalyse, filter op
  `rg-playground-sam`. Of:
  ```bash
  az consumption usage list --start-date $(date -d "-30 days" +%F) --end-date $(date +%F) \
    --query "[?contains(instanceId,'rg-playground-sam')].{resource:instanceName,kosten:pretaxCost}" -o table
  ```

## Policies (de guardrail)

Deze policies staan op het **abonnement**, dus ook een Owner van de resourcegroep kan ze
niet weghalen. Krijg je `RequestDisallowedByPolicy`, lees dan welke policy het is
(`pg-...`) en kies de toegestane variant. **Zoek geen omweg**; vraag je begeleider als je
denkt dat een policy onterecht blokkeert.

| Policy | Effect | Waarom |
|---|---|---|
| `pg-alleen-eu` | Weigert | Alleen regio's in de EU: swedencentral, westeurope, northeurope, germanywestcentral, francecentral, italynorth, polandcentral, spaincentral. Data blijft onder de AVG. |
| `pg-verboden-types` | Weigert | Dure of onnodige diensten: AKS, VM scale sets, Azure Firewall, Application Gateway, Bastion, VPN-gateways, NAT-gateway, Front Door/CDN, API Management, Databricks, Synapse, Fabric, ML-compute, enz. |
| `pg-kleine-vms` | Weigert | Mocht je toch een VM nodig hebben: alleen kleine B-serie (B1ls, B1s, B1ms, B2s, B2ats_v2). Voor een dashboard heb je geen VM nodig. |
| `pg-ai-geen-sleutels` | Weigert | AI-resources moeten sleutels uit hebben. Gebruik Entra ID / managed identity. |
| `pg-foundry-eu-guardrail` | Weigert | Modeldeployments alleen als `Standard` of `DataZoneStandard` (EU), met guardrail `guardrail-strikt`, maximaal 50K tokens per minuut. `GlobalStandard` kan data buiten de EU verwerken en is dus geweigerd; Provisioned (PTU) is te duur. |
| `pg-subnet-vereist-nsg` | Weigert | Elk subnet moet een NSG (firewall) hebben. |
| `pg-ca-env-in-vnet` | Weigert | Een Container Apps-omgeving moet in een eigen VNet staan (dan geldt de NSG). Gebruik `cae-playground`. |
| `pg-ca-alleen-https` | Weigert | Container Apps alleen via HTTPS. |
| `pg-ca-login-verplicht` | Controleert | Meldt Container Apps zonder ingebouwde login. |
| `pg-ca-managed-identity` | Controleert | Meldt Container Apps zonder managed identity. |
| `pg-storage-https` | Weigert | Storage alleen via HTTPS. |
| `pg-storage-niet-publiek` | Weigert | Geen publiek leesbare storage-containers. |

De definities staan in de SafeCoding-repo onder `azure/policies/`.
Of je resources voldoen: Azure-portal → Policy → Compliance.

## Waarschuwen als een wijziging de policies overrulet

De leerling is Owner en ook Global Administrator. Technisch kan hij de guardrail dus wegnemen.
Daarom **waarschuwt de agent altijd** voordat zo'n wijziging gebeurt, of de leerling het nu
zelf typt, aan de agent vraagt, of het in een script, Bicep-, Terraform- of
workflowbestand staat.

### Wanneer waarschuwen

| Wijziging | Voorbeeld |
|---|---|
| Een policy-toewijzing of -definitie wijzigen, uitzetten of verwijderen | `az policy assignment delete`, `enforcementMode: DoNotEnforce`, effect van `Deny` naar `Audit` |
| Een uitzondering maken op een policy | `az policy exemption create`, een resourcegroep aan `notScopes` toevoegen |
| Het budget of de mailmeldingen wijzigen of verwijderen | `az consumption budget delete`, bedrag verhogen, ontvanger weghalen |
| Zichzelf of een ander meer rechten geven | rol toewijzen op het abonnement, "Access management for Azure resources" aanzetten (elevate), User Access Administrator, een nieuwe Global Admin |
| Iets buiten `rg-playground-sam` of buiten de EU | andere resourcegroep, ander abonnement, regio `eastus` |
| Een beveiliging zwakker maken die een policy afdwingt of controleert | NSG-regel die meer openzet dan 443, NSG van het subnet halen, API-sleutels aanzetten op Foundry (`disableLocalAuth: false`), `GlobalStandard`-deployment, guardrail wijzigen of loskoppelen, HTTP toestaan, login (Easy Auth) uitzetten, registry-admin aan, publieke storage |
| Een policy-fout "oplossen" door de resource anders te noemen, in een andere scope te zetten of via de REST-API om de CLI-controle heen te werken | elke omweg na `RequestDisallowedByPolicy` |

### Hoe waarschuwen

Stop vóór het uitvoeren of opslaan en geef deze waarschuwing, in deze vorm:

```text
⚠️ WAARSCHUWING: deze wijziging overrulet een guardrail.
Wat: <de wijziging in één zin>
Welke guardrail: <policy-naam, budget, NSG of rol>
Wat er dan kan gebeuren: <het risico in gewone taal, bv. "data van het model kan
buiten de EU verwerkt worden" of "de kosten zijn niet meer begrensd">
Veilig alternatief: <de toegestane variant>
Dit doe ik niet zelf. Wil je dit echt, overleg dan eerst met je begeleider.
```

Regels:
- **De agent voert zo'n wijziging nooit zelf uit**, ook niet na "ja" of "doe het nou
  maar". Dit is een harde regel uit `CLAUDE.md`.
- Ook niet "even tijdelijk" of "alleen om te testen". Een tijdelijke uitzondering wordt
  vaak vergeten.
- Staat de wijziging in een bestand dat de leerling wil committen (Bicep, Terraform,
  workflow, script), dan waarschuwt de agent ook, en zet hij bij `opleveren` een rood
  punt op de checklist.
- Leg in twee zinnen uit **wat de guardrail beschermt**. Het doel is dat de leerling snapt
  waarom hij er staat, niet alleen dat het niet mag.
- Twijfel je of iets een guardrail raakt: waarschuw.

## Goedkoopste keuzes voor een dashboard

| Nodig | Kies | Waarom / kosten (richtprijs, controleer in de prijscalculator) |
|---|---|---|
| App draaien | **Container App** in `cae-playground`, `min-replicas 0` | Scale-to-zero. Elke maand gratis: 180.000 vCPU-seconden, 360.000 GiB-seconden en 2 miljoen verzoeken. Een leerdashboard blijft daar bijna altijd onder. |
| Image opslaan | **Azure Container Registry Basic**, admin-gebruiker **uit**, ophalen met managed identity | Ongeveer €5 per maand, maar geen wachtwoord nodig. Alternatief gratis: GitHub Container Registry, dan heb je wel een token als secret nodig. |
| Data (eerst) | **Nepdata als JSON/CSV in de repo** | Gratis en er kan niets lekken. |
| Data (later) | **Azure SQL Database, gratis aanbod** (`--use-free-limit`) of **Cosmos DB free tier** | SQL: 100.000 vCore-seconden en 32 GB per maand gratis. Cosmos: 1000 RU/s en 25 GB gratis, één per abonnement. Beide met Entra-login, geen wachtwoord. |
| Geheimen | Liefst geen (managed identity). Anders **Key Vault Standard** | Centen per maand. |
| AI | `gpt-4.1-mini` dat al klaarstaat | Je betaalt alleen voor tokens. |
| Uitrollen | **GitHub Actions met OIDC** (federated credential) | Gratis, en geen wachtwoord van Azure in GitHub. |
| Statische site | Static Web Apps **Free** | Let op: inloggen met alleen je eigen tenant vereist het Standard-plan (ongeveer €9 per maand). Voor een dashboard met login is een Container App met Easy Auth goedkoper. |

**Altijd**: noem de verwachte kosten voordat je iets aanmaakt, en ruim op wat je niet meer
gebruikt (`az containerapp delete`, `az acr delete`). Wat niet bestaat, kost niets.

## Een Container App uitrollen (het veilige recept)

Laat de leerling elke stap zien en uitleggen voordat je hem uitvoert (skill `agent-veiligheid`).

```bash
RG=rg-playground-sam
APP=ca-dashboard
ACR=acrsam$RANDOM          # moet wereldwijd uniek zijn, alleen kleine letters en cijfers

# 1. Registry zonder admin-wachtwoord (ongeveer €5 per maand)
az acr create -g $RG -n $ACR --sku Basic --admin-enabled false -l swedencentral

# 2. Image bouwen in Azure (geen Docker op je laptop nodig)
az acr build -r $ACR -t dashboard:v1 .

# 3. Container App met managed identity, scale-to-zero, alleen HTTPS
az containerapp create -g $RG -n $APP --environment cae-playground \
  --image $ACR.azurecr.io/dashboard:v1 \
  --registry-server $ACR.azurecr.io --registry-identity system \
  --system-assigned \
  --ingress external --target-port 3000 --transport auto \
  --min-replicas 0 --max-replicas 1 --cpu 0.25 --memory 0.5Gi \
  --env-vars FOUNDRY_ENDPOINT=https://pp-playground-sam.cognitiveservices.azure.com/ NODE_ENV=production

# 4. De app mag het model gebruiken (alleen dat, niets anders)
PRINCIPAL=$(az containerapp show -g $RG -n $APP --query identity.principalId -o tsv)
FOUNDRY=$(az cognitiveservices account show -g $RG -n aif-playground-sam --query id -o tsv)
az role assignment create --assignee-object-id $PRINCIPAL --assignee-principal-type ServicePrincipal \
  --role "Cognitive Services OpenAI User" --scope $FOUNDRY

# 5. Login verplicht (Easy Auth met Entra ID, alleen de eigen tenant)
#    Maak eerst een app-registratie aan (Entra ID → App-registraties → Nieuw),
#    single tenant, redirect-URI: https://<app-url>/.auth/login/aad/callback
#    Zet daarna in Entra ID → Enterprise-apps → <app> → Eigenschappen: "Toewijzing vereist" = Ja,
#    en wijs alleen de mensen toe die erbij mogen.
az containerapp auth microsoft update -g $RG -n $APP \
  --client-id <app-id> --client-secret <secret> \
  --issuer https://login.microsoftonline.com/<tenant-id>/v2.0 --yes
az containerapp auth update -g $RG -n $APP --unauthenticated-client-action RedirectToLoginPage --enabled true

# 6. Controleren: zonder login moet dit 302 (redirect naar login) geven
curl -s -o /dev/null -w "%{http_code}\n" https://$(az containerapp show -g $RG -n $APP --query properties.configuration.ingress.fqdn -o tsv)/
```

Het client secret uit stap 5 typ je **niet** in de chat met de AI en zet je niet in een
bestand: Azure slaat het op als Container App secret. Laat de leerling het zelf in de terminal
plakken.

## Daarna: uitrollen alleen via GitHub (OIDC)

De stappen hierboven richten alles één keer in. **Elke volgende versie gaat via de
workflow `veiligheid`** (job `uitrollen`): die draait alleen vanaf `main`, alleen als de
guardrail-tests, de geheimen-scan en je tests groen zijn, en zonder wachtwoord.

Hoe "zonder wachtwoord" werkt: GitHub geeft de workflow een kortlevend token dat zegt
"ik ben de workflow van repo X op branch main". Azure vertrouwt precies dat token via een
**federated credential**. Er staat dus geen Azure-wachtwoord in GitHub dat kan lekken, en
een andere branch, een pull request of een fork krijgt geen toegang.

Eenmalig, **door de leerling zelf** (de guardrails laten de AI geen rollen toewijzen):

```bash
RG=rg-playground-sam; APP=ca-dashboard; ACR=<naam van je registry>
REPO=<github-account>/mijn-dashboard

# 1. Een identiteit voor de workflow (een app-registratie zonder wachtwoord)
APPID=$(az ad app create --display-name gh-uitrollen-mijn-dashboard --query appId -o tsv)
SP=$(az ad sp create --id $APPID --query id -o tsv)

# 2. Alleen workflow-runs vanaf main mogen inloggen
az ad app federated-credential create --id $APPID --parameters "{
  \"name\": \"main\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"repo:$REPO:ref:refs/heads/main\",
  \"audiences\": [\"api://AzureADTokenExchange\"] }"

# 3. Kleinste rollen op de kleinste scope (skill rbac): image bouwen en pushen in de
#    registry, en alleen deze ene Container App bijwerken. Geen Contributor op de groep.
ACRID=$(az acr show -n $ACR --query id -o tsv)
APPRES=$(az containerapp show -g $RG -n $APP --query id -o tsv)
az role assignment create --assignee-object-id $SP --assignee-principal-type ServicePrincipal \
  --role "Container Registry Tasks Contributor" --scope $ACRID
az role assignment create --assignee-object-id $SP --assignee-principal-type ServicePrincipal \
  --role "AcrPush" --scope $ACRID
az role assignment create --assignee-object-id $SP --assignee-principal-type ServicePrincipal \
  --role "Container Apps Contributor" --scope $APPRES

# 4. De workflow vertellen waar alles is. Dit zijn geen geheimen, daarom "variables".
gh variable set AZURE_CLIENT_ID --body $APPID
gh variable set AZURE_TENANT_ID --body $(az account show --query tenantId -o tsv)
gh variable set AZURE_SUBSCRIPTION_ID --body $(az account show --query id -o tsv)
gh variable set ACR_NAAM --body $ACR
gh variable set CONTAINERAPP_NAAM --body $APP
gh variable set UITROLLEN --body aan
```

Zet de drie roltoewijzingen in de roltabel van `besluiten.md`. Daarna: merge een pull
request naar `main` en kijk in GitHub → Actions hoe `uitrollen` als laatste draait, en
als eerste stopt zodra iets anders rood is. De laatste stap controleert dat `/` en
`/api/` zonder login een 302, 401 of 403 geven.

> Dit recept volgt Microsoft Learn (rollen: "Container Registry Tasks Contributor" en
> "AcrPush" voor `az acr build`, "Container Apps Contributor" voor het bijwerken). In de
> playground is het nog niet eerder gedraaid: loopt een stap vast op rechten, lees dan
> samen de foutmelding en geef niet "voor het gemak" een bredere rol.

## Nooit doen

- Niets buiten `rg-playground-sam` aanmaken of wijzigen.
- Geen policy, budget of NSG-regel weghalen of omzeilen om iets werkend te krijgen.
- Geen NSG-regel die alles toestaat (`*` naar `*`), en geen poorten open behalve 443.
- Geen `--admin-enabled true` op de registry, geen API-sleutels aanzetten op Foundry.
- Geen resources "even laten staan" die geld kosten: opruimen als je klaar bent.
