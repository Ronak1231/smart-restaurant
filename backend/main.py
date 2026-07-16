from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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


@app.get("/admin/me", response_model=schemas.AdminMe)
def admin_me(
    admin_username: str = Depends(auth.get_current_admin),
):
    return schemas.AdminMe(username=admin_username)


@app.put("/admin/account", response_model=schemas.Token)
def admin_update_account(
    payload: schemas.AdminUpdateCredentials,
    db: Session = Depends(get_db),
    admin_username: str = Depends(auth.get_current_admin),
):
    admin = db.query(models.Admin).filter(models.Admin.username == admin_username).first()
    if not admin or not auth.verify_password(payload.current_password, admin.hashed_password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    if not payload.new_username and not payload.new_password:
        raise HTTPException(status_code=400, detail="Provide a new username or a new password")

    if payload.new_username and payload.new_username != admin.username:
        existing = db.query(models.Admin).filter(models.Admin.username == payload.new_username).first()
        if existing:
            raise HTTPException(status_code=400, detail="That username is already taken")

    updated = crud.update_admin_credentials(db, admin, payload.new_username, payload.new_password)
    # username may have changed, so issue a fresh token bound to it
    token = auth.create_access_token({"sub": updated.username})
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


@app.put("/admin/menu/{food_id}", response_model=schemas.FoodOut)
def admin_update_food(
    food_id: int,
    food: schemas.FoodCreate,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.get_current_admin),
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
