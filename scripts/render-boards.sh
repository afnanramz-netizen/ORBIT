#!/usr/bin/env bash
# ORBIT — render the Phase 1 design boards as crisp 4K PNG stills.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cd "$ROOT"
mkdir -p renders/boards
for pair in "Board-Direction:01-direction" "Board-System:02-system" "Board-Storyboard:03-storyboard"; do
  id="${pair%%:*}"; name="${pair##*:}"
  bash scripts/remotion.sh still src/index.ts "$id" "renders/boards/board-$name.png" --scale=2 --log=warn
done
echo "✓ boards → renders/boards/"
