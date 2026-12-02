<#
.SYNOPSIS
  Zet de guardrail-policies voor de playground (opnieuw) neer.

.DESCRIPTION
  Wijst ingebouwde en eigen Azure Policies toe op abonnementsniveau, met
  uitzondering van de resourcegroepen in -Uitgezonderd. De toewijzing staat
  bewust op het abonnement en niet op de resourcegroep: een Owner van de
  resourcegroep kan een policy op de resourcegroep zelf weghalen, maar een
  policy op het abonnement niet.

  Draai zonder -Uitvoeren voor een dry run: dan zie je alleen wat er zou gebeuren.

.EXAMPLE
  ./toewijzen.ps1 -Abonnement "Azure subscription 1"              # dry run
  ./toewijzen.ps1 -Abonnement "Azure subscription 1" -Uitvoeren   # echt toewijzen
#>
param(
  [Parameter(Mandatory)] [string] $Abonnement,
  [string[]] $Uitgezonderd = @(),
  [switch] $Uitvoeren
)
$ErrorActionPreference = "Stop"
$sub = az account show --subscription $Abonnement --query id -o tsv
$scope = "/subscriptions/$sub"
$notScopes = @($Uitgezonderd | ForEach-Object { "$scope/resourceGroups/$_" })
$notScopesFile = Join-Path $env:TEMP "pg-notscopes.json"
ConvertTo-Json -InputObject $notScopes | Set-Content $notScopesFile -Encoding utf8
function Test-Az($wat) { if ($LASTEXITCODE -ne 0) { throw "Mislukt: $wat" } }
$hier = Split-Path -Parent $MyInvocation.MyCommand.Path

# Alleen EU-regio's. 'global' (bijv. budgetten, DNS) wordt door de ingebouwde policy zelf al toegestaan.
$euRegios = @("swedencentral","westeurope","northeurope","germanywestcentral","francecentral","italynorth","polandcentral","spaincentral")

# Dure of overbodige resourcetypen voor een dashboard-playground.
$verboden = @(
  "Microsoft.ContainerService/managedClusters",
  "Microsoft.Compute/virtualMachineScaleSets",
  "Microsoft.Compute/dedicatedHosts",
  "Microsoft.Compute/hostGroups",
  "Microsoft.Sql/managedInstances",
  "Microsoft.Network/azureFirewalls",
  "Microsoft.Network/applicationGateways",
  "Microsoft.Network/bastionHosts",
  "Microsoft.Network/virtualNetworkGateways",
  "Microsoft.Network/expressRouteCircuits",
  "Microsoft.Network/ddosProtectionPlans",
  "Microsoft.Network/natGateways",
  "Microsoft.Network/frontDoors",
  "Microsoft.Cdn/profiles",
  "Microsoft.ApiManagement/service",
  "Microsoft.Databricks/workspaces",
  "Microsoft.Synapse/workspaces",
  "Microsoft.Fabric/capacities",
  "Microsoft.PowerBIDedicated/capacities",
  "Microsoft.Kusto/clusters",
  "Microsoft.HDInsight/clusters",
  "Microsoft.AVS/privateClouds",
  "Microsoft.MachineLearningServices/workspaces/computes",
  "Microsoft.CognitiveServices/accounts/commitmentPlans"
)

# naam | definitie-id (ingebouwd) of bestand (eigen) | parameters
$toewijzingen = @(
  @{ naam="pg-alleen-eu";              def="e56962a6-4747-49cd-b67b-bf8b01975c4c"; par=@{ listOfAllowedLocations=$euRegios } },
  @{ naam="pg-verboden-types";         def="6c112d4e-5bc7-47ae-a041-ea2d9dccd749"; par=@{ listOfResourceTypesNotAllowed=$verboden } },
  @{ naam="pg-kleine-vms";             def="cccc23c7-8427-4f53-ad12-b6a63eb452b3"; par=@{ listOfAllowedSKUs=@("Standard_B1ls","Standard_B1s","Standard_B1ms","Standard_B2s","Standard_B2ats_v2") } },
  @{ naam="pg-ai-geen-sleutels";       def="71ef260a-8f18-47b7-abcb-62d0673d94dc"; par=@{ effect="Deny" } },
  @{ naam="pg-ca-alleen-https";        def="0e80e269-43a4-4ae9-b5bc-178126b8a5cb"; par=@{ effect="Deny" } },
  @{ naam="pg-ca-managed-identity";    def="b874ab2d-72dd-47f1-8cb5-4a306478a4e7"; par=@{ effect="Audit" } },
  @{ naam="pg-ca-login-verplicht";     def="2b585559-a78e-4cc4-b1aa-fb169d2f6b96"; par=@{ effect="AuditIfNotExists" } },
  @{ naam="pg-ca-env-in-vnet";         def="8b346db6-85af-419b-8557-92cee2c0f9bb"; par=@{ effect="Deny" } },
  @{ naam="pg-storage-https";          def="404c3081-a854-4457-ae30-26a93ef643f9"; par=@{ effect="Deny" } },
  @{ naam="pg-storage-niet-publiek";   def="4fa4b6c0-31ca-4c0d-b10d-24b96f62a751"; par=@{ effect="Deny" } },
  @{ naam="pg-subnet-vereist-nsg";     bestand="subnet-vereist-nsg.json";               par=@{} },
  @{ naam="pg-foundry-eu-guardrail";   bestand="foundry-deployments-eu-guardrail.json"; par=@{} }
)

foreach ($t in $toewijzingen) {
  if ($t.bestand) {
    $json = Get-Content (Join-Path $hier $t.bestand) -Raw | ConvertFrom-Json
    $defNaam = "def-" + $t.naam
    Write-Host "[$($t.naam)] eigen definitie '$defNaam' uit $($t.bestand)"
    if ($Uitvoeren) {
      $rule = Join-Path $env:TEMP "$defNaam-rule.json"; $json.policyRule | ConvertTo-Json -Depth 30 | Set-Content $rule -Encoding utf8
      $pars = Join-Path $env:TEMP "$defNaam-params.json"; ($json.parameters | ConvertTo-Json -Depth 30) | Set-Content $pars -Encoding utf8
      az policy definition create --name $defNaam --subscription $sub --display-name $json.displayName --description $json.description `
        --mode $json.mode --rules "@$rule" --params "@$pars" -o none
      Test-Az "definitie $defNaam"
    }
    $defId = "$scope/providers/Microsoft.Authorization/policyDefinitions/$defNaam"
  } else {
    $defId = $t.def
    # Alleen parameters meegeven die de definitie echt kent (sommige oudere versies hebben geen 'effect').
    $bekend = @((az policy definition show --name $t.def --query parameters -o json | ConvertFrom-Json).PSObject.Properties.Name)
    foreach ($k in @($t.par.Keys)) { if ($bekend -notcontains $k) { $t.par.Remove($k) } }
    Write-Host "[$($t.naam)] ingebouwd $($t.def)"
  }
  $p = @{}; foreach ($k in $t.par.Keys) { $p[$k] = @{ value = $t.par[$k] } }
  Write-Host "    parameters: $(($p | ConvertTo-Json -Depth 10 -Compress))"
  if ($Uitvoeren) {
    $pf = Join-Path $env:TEMP "$($t.naam)-assign.json"; ($p | ConvertTo-Json -Depth 10) | Set-Content $pf -Encoding utf8
    az policy assignment create --name $t.naam --scope $scope --policy $defId --params "@$pf" --not-scopes "@$notScopesFile" `
      --display-name $t.naam --description "Guardrail voor de playground. Zie de SafeCoding-repo, map azure/policies." -o none
    Test-Az "toewijzing $($t.naam)"
    Write-Host "    toegewezen" -ForegroundColor Green
  }
}
if (-not $Uitvoeren) { Write-Host "`nDroge run. Voeg -Uitvoeren toe om echt toe te wijzen." -ForegroundColor Yellow }
