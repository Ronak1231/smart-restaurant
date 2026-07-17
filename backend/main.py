from typing import List, Optional
from datetime import datetime, date
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from . import models, schemas, crud, auth
from .recommend import get_recommendations
from .seed_data import seed
from .migrations import run_startup_migrations

# Heal any pre-existing database whose `orders.status` column was created
# under the old DB-level Enum (SQLite CHECK constraint / Postgres native
# enum type), THEN create any missing tables, THEN seed defaults.
run_startup_migrations(engine)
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
    user = crud.get_user_by_username(db, payload.username)
    if not user or not auth.verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = auth.create_access_token({"sub": user.username, "role": user.role})
    return schemas.Token(access_token=token)


@app.get("/admin/me", response_model=schemas.AdminMe)
def admin_me(
    current: auth.CurrentUser = Depends(auth.get_current_user),
):
    return schemas.AdminMe(username=current.username, role=current.role)


@app.put("/admin/account", response_model=schemas.Token)
def admin_update_account(
    payload: schemas.AdminUpdateCredentials,
    db: Session = Depends(get_db),
    current: auth.CurrentUser = Depends(auth.get_current_user),
):
    user = crud.get_user_by_username(db, current.username)
    if not user or not auth.verify_password(payload.current_password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    if not payload.new_username and not payload.new_password:
        raise HTTPException(status_code=400, detail="Provide a new username or a new password")

    if payload.new_username and payload.new_username != user.username:
        existing = crud.get_user_by_username(db, payload.new_username)
        if existing:
            raise HTTPException(status_code=400, detail="That username is already taken")

    updated = crud.update_admin_credentials(db, user, payload.new_username, payload.new_password)
    # username may have changed, so issue a fresh token bound to it
    token = auth.create_access_token({"sub": updated.username, "role": updated.role})
    return schemas.Token(access_token=token)


# =========================================================
# USER MANAGEMENT (admin only) — register / list / delete staff & admins
# =========================================================

@app.get("/admin/users", response_model=List[schemas.UserOut])
def list_users(
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    return crud.list_users(db)


@app.post("/admin/users", response_model=schemas.UserOut)
def create_user(
    payload: schemas.UserCreate,
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    if payload.role not in ("admin", "staff"):
        raise HTTPException(status_code=400, detail="role must be 'admin' or 'staff'")
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password should be at least 6 characters")
    if crud.get_user_by_username(db, payload.username):
        raise HTTPException(status_code=400, detail="That username is already taken")
    return crud.create_user(db, payload.username, payload.password, payload.role)


@app.delete("/admin/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current: auth.CurrentUser = Depends(auth.require_admin),
):
    target = crud.get_user(db, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.username == current.username:
        raise HTTPException(status_code=400, detail="You can't delete your own account while signed in")
    if target.role == "admin" and crud.count_admins(db) <= 1:
        raise HTTPException(status_code=400, detail="Can't delete the last remaining admin")
    crud.delete_user(db, user_id)
    return {"deleted": True, "user_id": user_id}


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
    date: Optional[str] = None,  # YYYY-MM-DD; defaults to today
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    target_date = None
    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d").date()
        except ValueError:
            raise HTTPException(status_code=400, detail="date must be in YYYY-MM-DD format")
    return crud.get_dashboard_stats(db, target_date=target_date)


@app.get("/admin/revenue", response_model=schemas.RevenueStats)
def admin_revenue(
    start_date: Optional[str] = None,  # YYYY-MM-DD; defaults to today
    end_date: Optional[str] = None,    # YYYY-MM-DD; defaults to today
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    today = datetime.utcnow().date()
    try:
        start = datetime.strptime(start_date, "%Y-%m-%d").date() if start_date else today
        end = datetime.strptime(end_date, "%Y-%m-%d").date() if end_date else today
    except ValueError:
        raise HTTPException(status_code=400, detail="dates must be in YYYY-MM-DD format")
    if end < start:
        raise HTTPException(status_code=400, detail="end_date must not be before start_date")
    return crud.get_revenue_stats(db, start_date=start, end_date=end)


@app.post("/admin/menu", response_model=schemas.FoodOut)
def admin_add_food(
    food: schemas.FoodCreate,
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    return crud.create_food(db, food)


@app.get("/admin/menu", response_model=List[schemas.FoodOut])
def admin_get_full_menu(
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    return crud.get_menu(db, only_in_stock=False)


@app.put("/admin/menu/{food_id}", response_model=schemas.FoodOut)
def admin_update_food(
    food_id: int,
    food: schemas.FoodCreate,
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    updated = crud.update_food(db, food_id, food)
    if not updated:
        raise HTTPException(status_code=404, detail="Food not found")
    return updated


@app.put("/admin/menu/{food_id}/stock", response_model=schemas.FoodOut)
def admin_toggle_stock(
    food_id: int,
    in_stock: bool,
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    food = crud.update_food_stock(db, food_id, in_stock)
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return food


@app.delete("/admin/menu/{food_id}")
def admin_delete_food(
    food_id: int,
    db: Session = Depends(get_db),
    _admin: auth.CurrentUser = Depends(auth.require_admin),
):
    food = crud.delete_food(db, food_id)
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return {"deleted": True, "food_id": food_id}
