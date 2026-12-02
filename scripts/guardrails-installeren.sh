#!/usr/bin/env bash
# Zet de belangrijkste guardrail-regels ook in je eigen Claude-instellingen (~/.claude/settings.json),
# eenmalig per laptop: bypass-modus uit en geen inlog- of sleutelbestanden lezen, in elk project.
# Het voegt alleen toe en maakt eerst een back-up. Zonder --uitvoeren is het een dry run.
#   ./scripts/guardrails-installeren.sh              laat zien wat er zou gebeuren
#   ./scripts/guardrails-installeren.sh --uitvoeren  echt doen
set -euo pipefail
bron="$(cd "$(dirname "$0")/.." && pwd)"
command -v node >/dev/null || { echo "Node.js ontbreekt. Installeer het eerst: brew install node"; exit 1; }
exec node "$bron/.guardrails/installeer.mjs" "$@"
