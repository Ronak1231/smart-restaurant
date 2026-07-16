# Deploying for free: Neon + Render + Vercel

This gets you a live URL for the customer site (like Streamlit Cloud, but a
real custom UI), a live API, and a real Postgres database — no paid tiers.

```
Vercel (frontend, static)  ─────►  Render (FastAPI backend)  ─────►  Neon (Postgres)
your-app.vercel.app              your-api.onrender.com            ep-xxxx.neon.tech
```

Streamlit's dashboard (`admin_app.py`) stays as-is; it's an internal tool,
so it's fine to run it separately (locally, or on Render as a second service —
see step 4).

---

## 1. Neon Postgres (database)

1. Go to [neon.tech](https://neon.tech) → sign up free → **New Project**.
2. Copy the connection string from the dashboard. It looks like:
   ```
   postgresql://user:password@ep-xxxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Keep this — you'll paste it into Render as `DATABASE_URL` in step 2.
4. That's it. `backend/database.py` already switches to Postgres automatically
   whenever `DATABASE_URL` is set (SQLite is only the local-dev fallback).
   Tables and the default admin/menu are created automatically the first
   time the backend starts against this database.

Free tier notes: never expires, full SQL access via Neon's SQL editor or any
Postgres client, and the compute auto-suspends after ~5 min idle and wakes on
the next request in under a second (the backend already handles this via
`pool_pre_ping`).

## 2. Render (FastAPI backend)

1. Push this repo to GitHub.
2. [render.com](https://render.com) → **New → Web Service** → connect the repo.
3. Settings:
   - **Root directory:** repo root (where `requirements.txt` lives)
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Instance type:** Free
4. Environment variables (Render dashboard → Environment):
   ```
   DATABASE_URL=<your Neon connection string from step 1>
   JWT_SECRET_KEY=<a long random string>
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=<pick something better than admin123>
   ```
5. Deploy. Note the URL Render gives you, e.g. `https://smart-restaurant-api.onrender.com`.
6. Once you have your Vercel domain (step 3), tighten CORS in
   `backend/main.py` from `allow_origins=["*"]` to your actual Vercel URL.

Render's free tier spins the service down after 15 min idle and takes ~30-60s
to wake on the next request — fine for a demo, mention it if presenting live.

## 3. Vercel (Next.js customer frontend)

1. In `frontend-next/`, set the production API URL:
   ```bash
   cd frontend-next
   cp .env.local.example .env.local
   # edit .env.local:
   # NEXT_PUBLIC_API_BASE_URL=https://smart-restaurant-api.onrender.com
   ```
2. Commit `.env.local`? No — instead set it as a Vercel **Environment
   Variable** (so it's not in git): key `NEXT_PUBLIC_API_BASE_URL`, value
   your Render URL.
3. [vercel.com](https://vercel.com) → **New Project** → import the repo →
   set **Root Directory** to `frontend-next`.
4. Framework preset: Next.js. Build command and output are auto-detected
   (`next build`, static export via `output: 'export'` in `next.config.js`).
5. Deploy. You get `your-app.vercel.app` — every `git push` redeploys it
   automatically, same workflow as Streamlit Cloud.

## 4. Admin dashboard (Streamlit)

Simplest: run it locally when you need it —
```bash
streamlit run frontend/admin_app.py
```
with `API_BASE_URL` in `.env` pointed at your Render URL.

If you want it live too, Render also hosts Streamlit apps for free as a
second **Web Service** from the same repo:
- **Start command:** `streamlit run frontend/admin_app.py --server.port $PORT --server.address 0.0.0.0`
- Set `API_BASE_URL` env var to the backend's own Render URL.

---

## Local dev checklist (before deploying)

```bash
# backend
cp .env.example .env          # defaults to SQLite, no setup needed
uvicorn backend.main:app --reload --port 8000

# customer frontend (new terminal)
cd frontend-next
cp .env.local.example .env.local   # points at localhost:8000
npm install
npm run dev                    # http://localhost:3000

# admin dashboard (new terminal)
streamlit run frontend/admin_app.py
```
