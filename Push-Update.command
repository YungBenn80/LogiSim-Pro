#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Download Node.js LTS from https://nodejs.org and re-run."
  read -r -p "Press Enter to close..."
  exit 1
fi

npm run push-update
echo ""
read -r -p "Press Enter to close this window..."
