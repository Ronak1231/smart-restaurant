import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text
)
from sqlalchemy.orm import relationship
from .database import Base


class OrderStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    cooking = "cooking"
    ready = "ready"
    completed = "completed"   # customer picked up / delivery handed over successfully
    lost = "lost"             # customer didn't show up / delivery couldn't be completed
    rejected = "rejected"


class OrderType(str, enum.Enum):
    pickup = "pickup"
    delivery = "delivery"


class UserRole(str, enum.Enum):
    admin = "admin"
    staff = "staff"


class User(Base):
    """Back-of-house login: admins have full control, staff can only work orders."""
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="staff", nullable=False)  # "admin" | "staff"


# Kept only so any pre-existing database with the old table doesn't break on
# startup; seed_data.py migrates any rows from here into `users` once.
class Admin(Base):
    __tablename__ = "admins"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)


class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    address = Column(String, default="")
    hashed_password = Column(String, nullable=False)

    orders = relationship("Order", back_populates="customer")


class Food(Base):
    __tablename__ = "foods"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, index=True)          # e.g. Starter, Main Course, Dessert
    cuisine = Column(String, index=True)            # e.g. North Indian, Chinese
    price = Column(Float, nullable=False)
    veg = Column(Boolean, default=True)
    spice_level = Column(String, default="medium")  # mild, medium, spicy
    meal_type = Column(String, default="any")       # breakfast, lunch, dinner, any
    protein = Column(String, default="none")        # paneer, chicken, none, etc.
    description = Column(Text, default="")
    image_url = Column(String, default="")
    in_stock = Column(Boolean, default=True)


class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    # Customer-facing identifier. Deliberately separate from the internal
    # auto-increment `id`: it's randomly generated (>= 6 digits), unique per
    # order, and is what's shown to / entered by customers so the sequential
    # internal id (which would leak order volume) is never exposed to them.
    tracking_id = Column(String, unique=True, index=True, nullable=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    table_or_address = Column(String, default="")
    order_type = Column(String, default="pickup")  # "pickup" | "delivery"
    # Plain string, NOT a DB-level Enum. A SQLAlchemy Enum() maps to a SQLite
    # CHECK constraint / a native Postgres ENUM type that gets locked in at
    # table-creation time. Adding new statuses later (e.g. "completed", "lost")
    # then makes every write fail with a constraint violation, because the
    # already-existing table on disk still only allows the original values.
    # Validation already happens in main.py against OrderStatus, so the DB
    # constraint was redundant risk with no upside.
    status = Column(String, default=OrderStatus.pending.value, nullable=False)
    amount = Column(Float, default=0.0)
    created_time = Column(DateTime, default=datetime.utcnow)

    customer = relationship("Customer", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    food_id = Column(Integer, ForeignKey("foods.id"))
    qty = Column(Integer, default=1)
    price = Column(Float, nullable=False)
    special_instructions = Column(String, default="")

    order = relationship("Order", back_populates="items")
    food = relationship("Food")


class RecommendationHistory(Base):
    __tablename__ = "recommendation_history"
    id = Column(Integer, primary_key=True, index=True)
    customer_phone = Column(String, index=True)
    answers = Column(Text)             # JSON string of the quiz answers
    recommended_food = Column(Text)    # JSON string of recommended food ids
    created_time = Column(DateTime, default=datetime.utcnow)


class Branch(Base):
    """A physical restaurant location, shown on the Branches page and in
    the home-page branch preview. Purely informational -- not tied to
    ordering/inventory."""
    __tablename__ = "branches"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)             # e.g. "Kharadi"
    area_label = Column(String, default="")            # e.g. "East Pune"
    address = Column(Text, default="")
    phone_primary = Column(String, default="")
    phone_secondary = Column(String, default="")
    hours = Column(String, default="8:00 AM - 11:00 PM")
    is_main_branch = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)


class ContactMessage(Base):
    """A message submitted via the public Contact page form."""
    __tablename__ = "contact_messages"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, default="")
    phone = Column(String, default="")
    message = Column(Text, nullable=False)
    created_time = Column(DateTime, default=datetime.utcnow)


class BanquetInquiry(Base):
    """A banquet-hall booking inquiry submitted via the Banquet page form."""
    __tablename__ = "banquet_inquiries"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, default="")
    event_type = Column(String, default="")     # e.g. Birthday, Wedding, Corporate
    guest_count = Column(Integer, default=0)
    preferred_date = Column(String, default="")  # free-text date, kept simple
    branch_preference = Column(String, default="")
    message = Column(Text, default="")
    created_time = Column(DateTime, default=datetime.utcnow)
