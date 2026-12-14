#!/usr/bin/env bash
# ORBIT — Remotion CLI wrapper.
# Calls the CLI through `node` directly. (The `.bin/remotion` shim / `npx remotion`
# makes Chrome Headless Shell crash on launch in some macOS shells — see README → Troubleshooting.)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
exec node "$ROOT/node_modules/@remotion/cli/remotion-cli.js" "$@"
