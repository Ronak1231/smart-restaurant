# PyInstaller spec — builds a single-file, offline-capable desktop exe that
# bundles the FastAPI backend and the pre-built Next.js static frontend.
#
# Build with:  pyinstaller desktop_app.spec
# Output:      dist/SmartRestaurant(.exe)
#
# IMPORTANT: run `npm run build` inside frontend-next/ BEFORE running this,
# so frontend-next/out/ exists — see build_exe.sh / build_exe.bat.

import sys
from pathlib import Path

block_cipher = None
project_root = Path(".").resolve()

datas = [
    (str(project_root / "frontend-next" / "out"), "frontend-next/out"),
    (str(project_root / ".env.example"), "."),
]

hiddenimports = [
    "uvicorn.logging",
    "uvicorn.loops",
    "uvicorn.loops.auto",
    "uvicorn.protocols",
    "uvicorn.protocols.http",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan",
    "uvicorn.lifespan.on",
    "backend",
    "backend.main",
    "backend.database",
    "backend.models",
    "backend.schemas",
    "backend.crud",
    "backend.auth",
    "backend.recommend",
    "backend.seed_data",
    "psycopg2",
    "sqlalchemy.dialects.postgresql",
    "sqlalchemy.dialects.sqlite",
    "passlib.handlers.bcrypt",
]

a = Analysis(
    ["desktop_app.py"],
    pathex=[str(project_root)],
    binaries=[],
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    runtime_hooks=[],
    excludes=[],
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name="SmartRestaurant",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=True,        # keep a console window so the person can see logs / stop it
    disable_windowed_traceback=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
