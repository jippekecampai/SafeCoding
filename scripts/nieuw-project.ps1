<#
.SYNOPSIS
  Zet de veiligheidsregels, de guardrails, de skills en de starterbestanden van SafeCoding in een (nieuwe) projectmap.

.DESCRIPTION
  Twee soorten bestanden:
  - Beheerd (de regels en de guardrails): CLAUDE.md, .gitattributes, .claude/settings.json, .claude/skills/,
    .guardrails/, .githooks/ en de workflow veiligheid. Met -Bijwerken worden ze vervangen door de
    nieuwste versie uit SafeCoding. Pas ze in je eigen repo niet aan.
  - Starter (van jou): alles uit starter/. Die worden nooit overschreven.
  Is de doelmap al een git-repo, dan zet het script ook de git-hooks aan (core.hooksPath).

.EXAMPLE
  ./scripts/nieuw-project.ps1 -Doel ..\mijn-azure
  ./scripts/nieuw-project.ps1 -Doel ..\mijn-azure -Bijwerken
#>
param(
  [Parameter(Mandatory)] [string] $Doel,
  [switch] $Bijwerken
)
$ErrorActionPreference = "Stop"
$bron = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
if (-not (Test-Path $Doel)) { New-Item -ItemType Directory -Path $Doel | Out-Null }
$Doel = (Resolve-Path $Doel).Path

function Kopieer($van, $naar, [bool]$vervang) {
  if ((Test-Path $naar) -and -not $vervang) { Write-Host "  overgeslagen (bestaat al): $naar" -ForegroundColor DarkGray; return }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $naar) | Out-Null
  Copy-Item $van $naar -Force
  Write-Host "  $naar" -ForegroundColor Green
}

$beheerdeBestanden = @("CLAUDE.md", ".gitattributes", ".claude/settings.json", ".github/workflows/veiligheid.yml")
$beheerdeMappen = @(".claude/skills", ".guardrails", ".githooks")

Write-Host "Regels, guardrails en skills (beheerd door SafeCoding):"
foreach ($f in $beheerdeBestanden) { Kopieer (Join-Path $bron $f) (Join-Path $Doel $f) $Bijwerken }
foreach ($m in $beheerdeMappen) {
  Get-ChildItem (Join-Path $bron $m) -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($bron.Length + 1)
    Kopieer $_.FullName (Join-Path $Doel $rel) $Bijwerken
  }
}

# Oude Codex-versie van de gids: die bestanden doen niets meer en horen weg.
$oud = @("AGENTS.md", ".agents", ".codex") | Where-Object { Test-Path (Join-Path $Doel $_) }
if ($oud) {
  Write-Host "Let op: oude Codex-bestanden gevonden ($($oud -join ', ')). De gids werkt nu met Claude;" -ForegroundColor Yellow
  Write-Host "  haal ze zelf weg (git rm -r $($oud -join ' ')) en commit dat via een pull request." -ForegroundColor Yellow
}

Write-Host "Starterbestanden (van jou, worden nooit overschreven):"
$starter = Join-Path $bron "starter"
Get-ChildItem $starter -Recurse -File -Force | ForEach-Object {
  $rel = $_.FullName.Substring($starter.Length + 1)
  $van = $_.FullName
  # Je voortgang en profiel uit hoofdstuk 0 en 1 (in de root van SafeCoding) gaan mee.
  if ($rel -eq "voortgang.md" -and (Test-Path (Join-Path $bron "voortgang.md"))) { $van = Join-Path $bron "voortgang.md" }
  Kopieer $van (Join-Path $Doel $rel) $false
}

if (Test-Path (Join-Path $Doel ".git")) {
  git -C $Doel config core.hooksPath .githooks
  Write-Host "`nGit-hooks staan aan (core.hooksPath = .githooks)." -ForegroundColor Green
} else {
  Write-Host "`nDit is nog geen git-repo. Volgende stap:" -ForegroundColor Yellow
  Write-Host "  cd `"$Doel`"; git init -b main; git config core.hooksPath .githooks"
  Write-Host "  git add .; git commit -m `"Start met SafeCoding-regels`""
}
Write-Host "`nControleer de guardrails:  node .guardrails/controleer.mjs" -ForegroundColor Cyan
Write-Host "Eenmalig per laptop:  ./scripts/guardrails-installeren.ps1  (vanuit de map SafeCoding)" -ForegroundColor Cyan
Write-Host "Klaar. Open de map in Claude Code (VS Code) of in het Code-tabblad van Claude Desktop en zeg: `"verder met de reis`"" -ForegroundColor Cyan
