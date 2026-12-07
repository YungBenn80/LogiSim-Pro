#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

echo ""
echo "======================================================"
echo "   LogiSim Pro — macOS .dmg Installer Builder"
echo "======================================================"
echo ""

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "This double-click builder must be run on macOS (it uses Apple hdiutil & iconutil)."
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Download Node.js LTS from https://nodejs.org and re-run."
  read -r -p "Press Enter to close..."
  exit 1
fi

echo "[1/4] Installing project dependencies..."
npm install

echo ""
echo "[2/4] Installing Electron macOS packager tools..."
npm run setup:desktop

echo ""
echo "[3/4] Generating multi-resolution macOS .icns app icon..."
npm run mac:icon

echo ""
echo "[4/4] Building offline app & packaging LogiSim Pro .dmg installer..."
npm run dist:mac

echo ""
echo "======================================================"
echo " DONE! Opening release/ folder with your .dmg file..."
echo "======================================================"
open release/
read -r -p "Press Enter to close this window..."
