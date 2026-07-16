# Desktop app (offline demo build)

Packages the FastAPI backend and the built Next.js customer site into a
single executable — double-click, browser opens, everything runs locally,
no internet required. Good for demos, judging rounds, or anywhere you can't
rely on wifi.

It runs on **SQLite by default** (a `restaurant.db` file created next to the
exe on first launch) so it's truly offline. You can point it at Neon instead
by dropping a `.env` file next to the exe with `DATABASE_URL=...` — but then
it needs internet, so for offline use just leave it on the SQLite default.

The admin dashboard (Streamlit) is **not** bundled into the exe — it's a
separate internal tool, run it with `streamlit run frontend/admin_app.py`
alongside the exe if you need it during the demo.

## Build it

Requires Node.js (18+) and Python (3.10+) installed. **Build on the OS you
want the executable for** — PyInstaller does not cross-compile (build on
Windows for a `.exe`, macOS for a mac app, Linux for a Linux binary).

**Windows:**
```cmd
build_exe.bat
```

**macOS / Linux:**
```bash
chmod +x build_exe.sh
./build_exe.sh
```

Either script:
1. Builds the Next.js frontend to static files (`frontend-next/out/`)
2. Installs Python deps + PyInstaller into a throwaway venv
3. Runs PyInstaller with `desktop_app.spec`, which bundles the backend code,
   the static frontend, and all Python dependencies into one file

Output: `dist/SmartRestaurant.exe` (Windows) or `dist/SmartRestaurant`
(macOS/Linux).

## Run it

Just double-click it (or run it from a terminal to see the logs). It:
1. Starts the FastAPI server on `http://127.0.0.1:8000`
2. Auto-creates the SQLite database, default admin user, and sample menu on
   first launch (same seeding logic as normal local dev)
3. Opens your default browser to the app automatically

Close the terminal/console window to stop it.

## Distributing it

The single file in `dist/` is everything — copy it to another machine (same
OS) and it runs standalone, no install step, no Node or Python required on
the target machine.

## Troubleshooting

- **"Failed to execute script" / import errors on first run:** a dependency
  wasn't picked up by PyInstaller's auto-detection. Add it to
  `hiddenimports` in `desktop_app.spec` and rebuild.
- **Blank page when it opens:** the frontend wasn't built before packaging —
  make sure `frontend-next/out/` exists (re-run `npm run build` inside
  `frontend-next/`) before running `pyinstaller desktop_app.spec` again.
- **Antivirus flags the exe:** normal for unsigned PyInstaller binaries;
  code-signing is outside the scope of a free/offline demo build.
