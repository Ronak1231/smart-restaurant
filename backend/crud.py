import random
from datetime import datetime, timedelta, date
from collections import Counter
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas


# ---------- Food ----------
def get_menu(db: Session, only_in_stock: bool = True):
    q = db.query(models.Food)
    if only_in_stock:
        q = q.filter(models.Food.in_stock == True)  # noqa: E712
    return q.all()


def get_food(db: Session, food_id: int):
    return db.query(models.Food).filter(models.Food.id == food_id).first()


def create_food(db: Session, food: schemas.FoodCreate):
    db_food = models.Food(**food.model_dump())
    db.add(db_food)
    db.commit()
    db.refresh(db_food)
    return db_food


def update_food_stock(db: Session, food_id: int, in_stock: bool):
    food = get_food(db, food_id)
    if food:
        food.in_stock = in_stock
        db.commit()
        db.refresh(food)
    return food


def update_food(db: Session, food_id: int, food_in: schemas.FoodCreate):
    db_food = get_food(db, food_id)
    if not db_food:
        return None
    for key, value in food_in.model_dump().items():
        setattr(db_food, key, value)
    db.commit()
    db.refresh(db_food)
    return db_food


def delete_food(db: Session, food_id: int):
    food = get_food(db, food_id)
    if food:
        db.delete(food)
        db.commit()
    return food


# ---------- Customer accounts ----------
def get_customer_by_email(db: Session, email: str):
    return db.query(models.Customer).filter(
        func.lower(models.Customer.email) == email.strip().lower()
    ).first()


def get_customer_by_phone(db: Session, phone: str):
    return db.query(models.Customer).filter(models.Customer.phone == phone).first()


def get_customer(db: Session, customer_id: int):
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()


def create_customer_account(db: Session, payload: schemas.CustomerRegister):
    from .auth import hash_password
    customer = models.Customer(
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        email=payload.email.strip().lower(),
        address=payload.address.strip(),
        hashed_password=hash_password(payload.password),
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


# ---------- Orders ----------
def generate_tracking_id(db: Session) -> str:
    """A random, customer-facing order code. Always at least 6 digits (i.e.
    more than 5) and guaranteed unique across all orders by checking the DB
    and retrying on the rare collision."""
    for _ in range(50):
        candidate = str(random.randint(100000, 999999))  # 6 digits
        exists = db.query(models.Order).filter(models.Order.tracking_id == candidate).first()
        if not exists:
            return candidate
    # Astronomically unlikely fallback: widen to 9 digits.
    while True:
        candidate = str(random.randint(100000000, 999999999))
        if not db.query(models.Order).filter(models.Order.tracking_id == candidate).first():
            return candidate


def create_order(db: Session, order_in: schemas.OrderCreate, customer: models.Customer):
    total = 0.0
    order_items = []
    for item in order_in.items:
        food = get_food(db, item.food_id)
        if not food or not food.in_stock:
            continue
        line_total = food.price * item.qty
        total += line_total
        order_items.append(models.OrderItem(
            food_id=food.id,
            qty=item.qty,
            price=food.price,
            special_instructions=item.special_instructions,
        ))

    db_order = models.Order(
        tracking_id=generate_tracking_id(db),
        customer_id=customer.id,
        table_or_address=order_in.table_or_address,
        order_type=order_in.order_type if order_in.order_type in ("pickup", "delivery") else "pickup",
        status=models.OrderStatus.pending,
        amount=total,
        items=order_items,
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order


def get_order(db: Session, order_id: int):
    return db.query(models.Order).filter(models.Order.id == order_id).first()


def get_order_by_tracking_id(db: Session, tracking_id: str):
    return db.query(models.Order).filter(models.Order.tracking_id == tracking_id).first()


def get_orders_for_customer(db: Session, customer_id: int):
    return (
        db.query(models.Order)
        .filter(models.Order.customer_id == customer_id)
        .order_by(models.Order.created_time.desc())
        .all()
    )


def get_all_orders(db: Session, status: str = None):
    q = db.query(models.Order).order_by(models.Order.created_time.desc())
    if status:
        q = q.filter(models.Order.status == status)
    return q.all()


def update_order_status(db: Session, order_id: int, new_status: str):
    order = get_order(db, order_id)
    if order:
        order.status = new_status
        db.commit()
        db.refresh(order)
    return order


def order_to_out(order: models.Order, db: Session) -> schemas.OrderOut:
    items_out = []
    for it in order.items:
        food = it.food
        items_out.append(schemas.OrderItemOut(
            food_id=it.food_id,
            food_name=food.name if food else None,
            qty=it.qty,
            price=it.price,
            special_instructions=it.special_instructions,
        ))
    return schemas.OrderOut(
        id=order.id,
        tracking_id=order.tracking_id or "",
        status=order.status.value if hasattr(order.status, "value") else order.status,
        amount=order.amount,
        table_or_address=order.table_or_address,
        order_type=order.order_type or "pickup",
        created_time=order.created_time,
        items=items_out,
        customer_name=order.customer.name if order.customer else "",
        customer_phone=order.customer.phone if order.customer else "",
    )


# ---------- Admin account ----------
def update_admin_credentials(db: Session, admin: models.User, new_username: str = None, new_password: str = None):
    from .auth import hash_password
    if new_username:
        admin.username = new_username
    if new_password:
        admin.hashed_password = hash_password(new_password)
    db.commit()
    db.refresh(admin)
    return admin


# ---------- Users (admin + staff accounts) ----------
def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()


def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()


def list_users(db: Session):
    return db.query(models.User).order_by(models.User.id.asc()).all()


def create_user(db: Session, username: str, password: str, role: str):
    from .auth import hash_password
    user = models.User(
        username=username,
        hashed_password=hash_password(password),
        role=role if role in ("admin", "staff") else "staff",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def count_admins(db: Session) -> int:
    return db.query(models.User).filter(models.User.role == "admin").count()


def delete_user(db: Session, user_id: int):
    user = get_user(db, user_id)
    if user:
        db.delete(user)
        db.commit()
    return user


# ---------- Analytics ----------
def get_dashboard_stats(db: Session, target_date: date = None) -> schemas.DashboardStats:
    if target_date is None:
        target_date = datetime.utcnow().date()
    day_start = datetime.combine(target_date, datetime.min.time())
    day_end = day_start + timedelta(days=1)

    days_orders = (
        db.query(models.Order)
        .filter(models.Order.created_time >= day_start, models.Order.created_time < day_end)
        .all()
    )

    total_sales = sum(
        o.amount for o in days_orders
        if o.status not in (models.OrderStatus.rejected, models.OrderStatus.lost)
    )
    pending = len([o for o in days_orders if o.status == models.OrderStatus.pending])
    cancelled = len([o for o in days_orders if o.status == models.OrderStatus.rejected])
    lost_orders = [o for o in days_orders if o.status == models.OrderStatus.lost]
    total_loss = sum(o.amount for o in lost_orders)

    food_counter = Counter()
    for o in days_orders:
        for it in o.items:
            if it.food:
                food_counter[it.food.name] += it.qty
    most_ordered = food_counter.most_common(1)[0][0] if food_counter else None

    return schemas.DashboardStats(
        date=target_date.isoformat(),
        today_sales=total_sales,
        total_orders_today=len(days_orders),
        pending_orders=pending,
        cancelled_orders=cancelled,
        lost_orders=len(lost_orders),
        total_loss=total_loss,
        most_ordered_food=most_ordered,
    )


def get_revenue_stats(db: Session, start_date: date, end_date: date) -> schemas.RevenueStats:
    """Detailed revenue breakdown for an inclusive date range (defaults handled by caller)."""
    range_start = datetime.combine(start_date, datetime.min.time())
    range_end = datetime.combine(end_date, datetime.min.time()) + timedelta(days=1)

    orders = (
        db.query(models.Order)
        .filter(models.Order.created_time >= range_start, models.Order.created_time < range_end)
        .order_by(models.Order.created_time.desc())
        .all()
    )

    completed = [o for o in orders if o.status == models.OrderStatus.completed]
    lost = [o for o in orders if o.status == models.OrderStatus.lost]
    rejected = [o for o in orders if o.status == models.OrderStatus.rejected]

    total_revenue = sum(o.amount for o in completed)
    total_loss = sum(o.amount for o in lost)

    revenue_by_type: dict = {}
    for o in completed:
        key = o.order_type or "pickup"
        revenue_by_type[key] = revenue_by_type.get(key, 0.0) + o.amount

    avg_order_value = (total_revenue / len(completed)) if completed else 0.0

    return schemas.RevenueStats(
        start_date=start_date.isoformat(),
        end_date=end_date.isoformat(),
        total_revenue=total_revenue,
        total_orders=len(orders),
        completed_orders=len(completed),
        lost_orders=len(lost),
        total_loss=total_loss,
        rejected_orders=len(rejected),
        avg_order_value=avg_order_value,
        revenue_by_type=revenue_by_type,
        orders=[order_to_out(o, db) for o in orders],
    )


# ---------- Branches ----------
def get_branches(db: Session):
    return db.query(models.Branch).order_by(models.Branch.display_order.asc()).all()


# ---------- Contact ----------
def create_contact_message(db: Session, payload: schemas.ContactMessageIn):
    msg = models.ContactMessage(
        name=payload.name.strip(),
        email=payload.email.strip(),
        phone=payload.phone.strip(),
        message=payload.message.strip(),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


def get_contact_messages(db: Session):
    return (
        db.query(models.ContactMessage)
        .order_by(models.ContactMessage.created_time.desc())
        .all()
    )


# ---------- Banquet inquiries ----------
def create_banquet_inquiry(db: Session, payload: schemas.BanquetInquiryIn):
    inquiry = models.BanquetInquiry(**payload.model_dump())
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


def get_banquet_inquiries(db: Session):
    return (
        db.query(models.BanquetInquiry)
        .order_by(models.BanquetInquiry.created_time.desc())
        .all()
    )
