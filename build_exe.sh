#!/usr/bin/env bash
# Builds the offline desktop app for the CURRENT operating system.
# PyInstaller cross-compiles for nothing — run this ON Windows (via build_exe.bat)
# to get a Windows .exe, or on macOS/Linux to get a native binary for that OS.
set -euo pipefail
cd "$(dirname "$0")"

echo "== 1/3: Building the Next.js frontend =="
cd frontend-next
npm install
npm run build   # -> frontend-next/out/
cd ..

echo "== 2/3: Installing Python deps (incl. PyInstaller) =="
python3 -m venv .build-venv
source .build-venv/bin/activate
pip install -r requirements.txt
pip install pyinstaller

echo "== 3/3: Building the executable =="
pyinstaller desktop_app.spec --noconfirm

deactivate
echo
echo "Done. Find it at: dist/SmartRestaurant"
echo "Run it directly, or double-click it — it opens the app in your browser."
