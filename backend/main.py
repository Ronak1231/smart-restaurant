import os
import sys
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from . import models, schemas, crud, auth
from .recommend import get_recommendations
from .seed_data import seed

# Create tables + seed default admin/menu on startup
Base.metadata.create_all(bind=engine)
seed()

app = FastAPI(title="Smart Restaurant Ordering & Recommendation API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten this to your frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "ok", "service": "smart-restaurant-api"}


# =========================================================
# CUSTOMER-FACING ENDPOINTS
# =========================================================

@app.get("/menu", response_model=List[schemas.FoodOut])
def get_menu(db: Session = Depends(get_db)):
    return crud.get_menu(db, only_in_stock=True)


@app.post("/recommend", response_model=schemas.RecommendResponse)
def recommend(prefs: schemas.RecommendRequest, db: Session = Depends(get_db)):
    picks, cost = get_recommendations(db, prefs)
    return schemas.RecommendResponse(recommended=picks, estimated_cost=cost)


@app.post("/order", response_model=schemas.OrderOut)
def place_order(order_in: schemas.OrderCreate, db: Session = Depends(get_db)):
    if not order_in.items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    order = crud.create_order(db, order_in)
    return crud.order_to_out(order, db)


@app.get("/order/{order_id}", response_model=schemas.OrderOut)
def track_order(order_id: int, db: Session = Depends(get_db)):
    order = crud.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return crud.order_to_out(order, db)


# =========================================================
# ADMIN AUTH
# =========================================================

@app.post("/admin/login", response_model=schemas.Token)
def admin_login(payload: schemas.AdminLogin, db: Session = Depends(get_db)):
    admin = db.query(models.Admin).filter(models.Admin.username == payload.username).first()
    if not admin or not auth.verify_password(payload.password, admin.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = auth.create_access_token({"sub": admin.username})
    return schemas.Token(access_token=token)


# =========================================================
# ADMIN ENDPOINTS (JWT protected)
# =========================================================

@app.get("/admin/orders", response_model=List[schemas.OrderOut])
def admin_get_orders(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    orders = crud.get_all_orders(db, status=status)
    return [crud.order_to_out(o, db) for o in orders]


@app.put("/admin/orders/{order_id}/status", response_model=schemas.OrderOut)
def admin_update_status(
    order_id: int,
    payload: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    valid_statuses = {s.value for s in models.OrderStatus}
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"status must be one of {valid_statuses}")
    order = crud.update_order_status(db, order_id, payload.status)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return crud.order_to_out(order, db)


@app.get("/admin/dashboard", response_model=schemas.DashboardStats)
def admin_dashboard(
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    return crud.get_dashboard_stats(db)


@app.post("/admin/menu", response_model=schemas.FoodOut)
def admin_add_food(
    food: schemas.FoodCreate,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    return crud.create_food(db, food)


@app.get("/admin/menu", response_model=List[schemas.FoodOut])
def admin_get_full_menu(
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    return crud.get_menu(db, only_in_stock=False)


@app.put("/admin/menu/{food_id}/stock", response_model=schemas.FoodOut)
def admin_toggle_stock(
    food_id: int,
    in_stock: bool,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    food = crud.update_food_stock(db, food_id, in_stock)
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return food


@app.delete("/admin/menu/{food_id}")
def admin_delete_food(
    food_id: int,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
):
    food = crud.delete_food(db, food_id)
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return {"deleted": True, "food_id": food_id}


# =========================================================
# STATIC FRONTEND (desktop / bundled mode)
# =========================================================
# If a built Next.js export (`frontend-next/out`) is sitting next to the
# backend — which is what the PyInstaller build produces — serve it here.
# This must be the LAST route added: FastAPI matches routes in registration
# order, so /menu, /order, etc. above are always matched first, and only
# unmatched paths fall through to these static files.

def _frontend_dir() -> str:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        # Running as a PyInstaller-built exe: files were unpacked here.
        base = sys._MEIPASS  # type: ignore[attr-defined]
    else:
        # Running normally: project root is one level above backend/.
        base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, "frontend-next", "out")


_static_dir = _frontend_dir()
if os.path.isdir(_static_dir):
    app.mount("/", StaticFiles(directory=_static_dir, html=True), name="frontend")
