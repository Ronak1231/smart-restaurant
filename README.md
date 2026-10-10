# Smart Restaurant Ordering & AI Recommendation System

FastAPI backend + SQLAlchemy database + JWT auth + rule-based/AI recommendations,
a **Next.js** customer ordering site, a **Streamlit** admin/kitchen dashboard,
and an optional offline **desktop app**.

Runs locally with **zero paid services** by default (SQLite, a free rule-based
recommender, no API keys) and is built so you can swap in Neon Postgres and a
real LLM later without touching business logic — just environment variables.

```
smart_restaurant/
├── backend/
│   ├── database.py        # SQLAlchemy engine/session (SQLite locally, Neon Postgres in prod)
│   ├── models.py           # ORM tables: Admin, Customer, Food, Order, OrderItem, RecommendationHistory
│   ├── schemas.py          # Pydantic request/response models
│   ├── auth.py              # JWT + password hashing for admin login
│   ├── crud.py              # Database read/write functions
│   ├── recommend.py         # Rule-based recommender + optional Gemini AI hook
│   ├── seed_data.py         # Creates tables, default admin, sample menu on first run
│   └── main.py               # FastAPI app — all routes, + serves the built frontend when bundled
├── frontend-next/           # Customer ordering site (Next.js, deploy free on Vercel)
│   ├── app/                  # pages, layout, global styles
│   ├── components/           # MenuGrid, RecommendQuiz, CartPanel, OrderTracker, Header
│   ├── lib/                  # api.ts (backend client), cart-context.tsx, types.ts
│   └── next.config.js        # static export config
├── frontend/
│   └── admin_app.py         # Streamlit: login, orders, kitchen queue, menu mgmt, analytics
├── desktop_app.py           # Offline desktop launcher (bundles backend + built frontend)
├── desktop_app.spec         # PyInstaller build spec
├── build_exe.sh / .bat      # One-command build scripts
├── requirements.txt
├── .env.example
├── DEPLOY.md                 # Neon + Render + Vercel, step by step
└── DESKTOP_EXE.md            # Building/running the offline .exe
```

---

## 1. Local setup (5 minutes)

```bash
cd smart_restaurant
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # defaults work out of the box — SQLite, no API keys
```

## 2. Run the backend

```bash
uvicorn backend.main:app --reload --port 8000
```

On first run this automatically creates `restaurant.db` (SQLite), a default
admin user (`admin` / `admin123`, from `.env`), and seeds 12 sample menu
items. Swagger UI (try every endpoint in the browser) is at
**http://localhost:8000/docs**.

## 3. Run the customer ordering site (Next.js)

In a **new terminal**:

```bash
cd frontend-next
cp .env.local.example .env.local   # points at http://localhost:8000
npm install
npm run dev
```

Opens at **http://localhost:3000**. Four tabs: **Menu** (browse/filter,
add to cart), **AI Pick** (quiz → recommended dishes), **Cart** (edit
quantities, checkout), **Track Order** (live status, polls every 8s).

## 4. Run the admin/kitchen dashboard (Streamlit)

In a **third terminal**:

```bash
streamlit run frontend/admin_app.py
```

Opens at **http://localhost:8501**. Log in with `admin` / `admin123`.
Orders (accept/reject), Kitchen Queue (cooking → ready → delivered),
Menu Management, and Analytics.

---

## How the AI recommendation works

`backend/recommend.py` is a **free, rule-based scorer** by default: hard-filters
on veg/non-veg and allergies, scores the rest on cuisine/spice/meal-type/protein
match, and returns the top picks that fit the budget.

To upgrade to a real LLM: get a free key at https://aistudio.google.com/apikey,
set `RECOMMENDER_MODE=gemini` and `GEMINI_API_KEY=...` in `.env`. No code
changes needed — it calls Gemini first and falls back to rule-based on any error.

---

## Deploying for free

See **[DEPLOY.md](DEPLOY.md)** for the full walkthrough: Neon (Postgres) →
Render (FastAPI backend) → Vercel (Next.js frontend), each on a free tier,
`git push` to redeploy — same workflow as Streamlit Cloud, but with a fully
custom UI.

## Offline desktop app

See **[DESKTOP_EXE.md](DESKTOP_EXE.md)** to build a single `.exe` (or macOS/
Linux binary) that bundles the backend and the customer site together —
double-click, no internet, no install step, for offline demos.

---

## Extending it further

- **QR code ordering**: generate a per-table QR pointing to the Next.js site
  with a `?table=5` query param.
- **Promo codes**: add a `discount_code` column to `Order`, validate against a
  new `PromoCode` table before computing `amount`.
- **Order history / reorder**: query `Order` by `customer.phone`.
- **WebSockets**: replace the tracker's polling with FastAPI `WebSocket`
  support for instant push updates.
- **OTP login**: swap the name/phone capture for a real OTP flow (e.g. MSG91,
  Twilio trial credits).

---

## Troubleshooting

- **"The kitchen isn't answering" in the Next.js site** → make sure the
  backend is running and `NEXT_PUBLIC_API_BASE_URL` in `.env.local` matches
  its address (this is baked in at build time — restart `npm run dev` after
  changing it).
- **bcrypt / passlib errors on install** → this repo pins `bcrypt==4.0.1` for
  compatibility with `passlib==1.7.4`; reinstall with the pinned versions in
  `requirements.txt` if you upgraded bcrypt manually.
- **Admin login fails** → check `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`
  match what you're typing, and that the `admins` table was empty on the
  backend's first run (that's the only time the seed admin is created).
- **Neon connection errors** → make sure `DATABASE_URL` uses `postgresql://`
  (not `postgres://`) and includes `?sslmode=require`; `backend/database.py`
  auto-corrects the scheme but the sslmode param must come from Neon's own
  connection string.
