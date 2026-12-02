<#
.SYNOPSIS
  Zet de belangrijkste guardrail-regels ook in je eigen Claude-instellingen (~/.claude/settings.json),
  eenmalig per laptop.

.DESCRIPTION
  De guardrails in .claude/settings.json geldt alleen in dit project. Dit script zorgt dat ook in
  elk ander project de bypass-modus uit staat en dat Claude je inlogbestanden (~/.azure,
  ~/.ssh, ~/.claude/.credentials.json) en sleutelbestanden niet leest.
  Het voegt alleen toe: je eigen keuzes blijven staan, en het maakt eerst een back-up.
  Zonder -Uitvoeren is het een dry run: je ziet alleen wat er zou gebeuren.
  Geldt voor Claude Code (VS Code, terminal) en het Code-tabblad van Claude Desktop.

.EXAMPLE
  ./scripts/guardrails-installeren.ps1              # laat zien wat er zou gebeuren
  ./scripts/guardrails-installeren.ps1 -Uitvoeren   # echt doen
#>
param([switch] $Uitvoeren)
$ErrorActionPreference = "Stop"
$bron = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$script = Join-Path $bron ".guardrails/installeer.mjs"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js ontbreekt. Installeer het eerst: winget install OpenJS.NodeJS.LTS" -ForegroundColor Red
  exit 1
}
if ($Uitvoeren) { node $script --uitvoeren } else { node $script }
exit $LASTEXITCODE
