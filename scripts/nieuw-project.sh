#!/usr/bin/env bash
# Zet de veiligheidsregels, de guardrails, de skills en de starterbestanden van SafeCoding in een
# (nieuwe) projectmap.
#  - Beheerd (regels en guardrails): CLAUDE.md, .gitattributes, .claude/settings.json, .claude/skills/, .guardrails/,
#    .githooks/ en de workflow veiligheid. Met --bijwerken vervangen door de nieuwste versie.
#  - Starter (van jou): alles uit starter/. Wordt nooit overschreven.
# Is de doelmap al een git-repo, dan worden ook de git-hooks aangezet.
#
#   ./scripts/nieuw-project.sh ../mijn-azure
#   ./scripts/nieuw-project.sh ../mijn-azure --bijwerken
set -euo pipefail

doel="${1:?Gebruik: nieuw-project.sh <doelmap> [--bijwerken]}"
bijwerken="${2:-}"
bron="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$doel"
doel="$(cd "$doel" && pwd)"

kopieer() { # van naar vervang
  if [[ -e "$2" && "$3" != "ja" ]]; then echo "  overgeslagen (bestaat al): $2"; return; fi
  mkdir -p "$(dirname "$2")"; cp "$1" "$2"; echo "  $2"
}
vervang=$([[ "$bijwerken" == "--bijwerken" ]] && echo ja || echo nee)

echo "Regels, guardrails en skills (beheerd door SafeCoding):"
for f in CLAUDE.md .gitattributes .claude/settings.json .github/workflows/veiligheid.yml; do kopieer "$bron/$f" "$doel/$f" "$vervang"; done
for m in .claude/skills .guardrails .githooks; do
  (cd "$bron" && find "$m" -type f) | while read -r f; do kopieer "$bron/$f" "$doel/$f" "$vervang"; done
done
chmod +x "$doel/.githooks/"* 2>/dev/null || true

# Oude Codex-versie van de gids: die bestanden doen niets meer en horen weg.
oud=""; for o in AGENTS.md .agents .codex; do [[ -e "$doel/$o" ]] && oud="$oud $o"; done
if [[ -n "$oud" ]]; then
  echo "Let op: oude Codex-bestanden gevonden:$oud. De gids werkt nu met Claude;"
  echo "  haal ze zelf weg (git rm -r$oud) en commit dat via een pull request."
fi

echo "Starterbestanden (van jou, worden nooit overschreven):"
(cd "$bron/starter" && find . -type f) | while read -r f; do
  van="$bron/starter/$f"
  # Je voortgang en profiel uit hoofdstuk 0 en 1 (in de root van SafeCoding) gaan mee.
  [[ "${f#./}" == "voortgang.md" && -f "$bron/voortgang.md" ]] && van="$bron/voortgang.md"
  kopieer "$van" "$doel/${f#./}" nee
done

if [[ -d "$doel/.git" ]]; then
  git -C "$doel" config core.hooksPath .githooks
  echo; echo "Git-hooks staan aan (core.hooksPath = .githooks)."
else
  echo
  echo "Dit is nog geen git-repo. Volgende stap:"
  echo "  cd \"$doel\" && git init -b main && git config core.hooksPath .githooks"
  echo "  git add . && git commit -m \"Start met SafeCoding-regels\""
fi
echo
echo "Controleer de guardrails:  node .guardrails/controleer.mjs"
echo "Eenmalig per laptop:  ./scripts/guardrails-installeren.sh  (vanuit de map SafeCoding)"
echo "Klaar. Open de map in Claude Code (VS Code) of in het Code-tabblad van Claude Desktop en zeg: \"verder met de reis\""
