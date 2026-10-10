@echo off
REM Builds SmartRestaurant.exe. Run this ON WINDOWS (PyInstaller does not
REM cross-compile) with Node.js and Python 3.10+ already installed.
cd /d "%~dp0"

echo == 1/3: Building the Next.js frontend ==
cd frontend-next
call npm install
call npm run build
cd ..

echo == 2/3: Installing Python deps (incl. PyInstaller) ==
python -m venv .build-venv
call .build-venv\Scripts\activate.bat
pip install -r requirements.txt
pip install pyinstaller

echo == 3/3: Building the executable ==
pyinstaller desktop_app.spec --noconfirm

call deactivate
echo.
echo Done. Find it at: dist\SmartRestaurant.exe
echo Double-click it to launch the app in your browser.
pause
