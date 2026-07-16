"""
Desktop launcher for the Smart Restaurant app.

Runs the FastAPI backend (which also serves the built Next.js frontend —
see the static mount at the bottom of backend/main.py) and opens the
customer site in the default browser. This is the entry point PyInstaller
packages into a single .exe for fully offline demos.

By default this runs on SQLite, stored next to the exe, so it works with
zero setup and no internet connection. Set DATABASE_URL before launching
(e.g. in a .env file next to the exe) to point it at Neon Postgres instead.
"""
import os
import sys
import threading
import time
import webbrowser

import uvicorn

HOST = "127.0.0.1"
PORT = 8000


def _open_browser():
    time.sleep(1.5)
    webbrowser.open(f"http://{HOST}:{PORT}/")


def main():
    # When frozen by PyInstaller, make sure relative paths (e.g. the SQLite
    # file) resolve next to the exe rather than into the temp unpack dir.
    if getattr(sys, "frozen", False):
        os.chdir(os.path.dirname(sys.executable))

    threading.Thread(target=_open_browser, daemon=True).start()

    print(f"Smart Restaurant is starting at http://{HOST}:{PORT}")
    print("Close this window to stop the app.")

    uvicorn.run("backend.main:app", host=HOST, port=PORT, log_level="info")


if __name__ == "__main__":
    main()
