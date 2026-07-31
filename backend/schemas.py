from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel


# ---------- Food ----------
class FoodOut(BaseModel):
    id: int
    name: str
    category: str
    cuisine: str
    price: float
    veg: bool
    spice_level: str
    meal_type: str
    protein: str
    description: str
    image_url: str
    in_stock: bool

    class Config:
        from_attributes = True


class FoodCreate(BaseModel):
    name: str
    category: str
    cuisine: str
    price: float
    veg: bool = True
    spice_level: str = "medium"
    meal_type: str = "any"
    protein: str = "none"
    description: str = ""
    image_url: str = ""
    in_stock: bool = True


# ---------- Customer account ----------
class CustomerRegister(BaseModel):
    name: str
    phone: str
    email: str
    address: str = ""
    password: str


class CustomerLogin(BaseModel):
    email: str
    password: str


class CustomerOut(BaseModel):
    id: int
    name: str
    phone: str
    email: str
    address: str

    class Config:
        from_attributes = True


# ---------- Order ----------
class OrderItemIn(BaseModel):
    food_id: int
    qty: int = 1
    special_instructions: str = ""


class OrderCreate(BaseModel):
    table_or_address: str = ""
    order_type: str = "pickup"  # "pickup" | "delivery"
    items: List[OrderItemIn]


class OrderItemOut(BaseModel):
    food_id: int
    food_name: Optional[str] = None
    qty: int
    price: float
    special_instructions: str

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    tracking_id: str = ""
    status: str
    amount: float
    table_or_address: str
    order_type: str
    created_time: datetime
    items: List[OrderItemOut]
    customer_name: str = ""
    customer_phone: str = ""

    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    status: str  # pending | accepted | cooking | ready | delivered | rejected


# ---------- Recommendation ----------
class RecommendRequest(BaseModel):
    phone: str = ""
    veg: Optional[bool] = None
    cuisine: Optional[str] = None
    spice_level: Optional[str] = None
    meal_type: Optional[str] = None
    budget: Optional[float] = None
    protein: Optional[str] = None
    allergies: Optional[str] = ""


class RecommendResponse(BaseModel):
    recommended: List[FoodOut]
    estimated_cost: float


# ---------- Auth ----------
class AdminLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AdminMe(BaseModel):
    username: str
    role: str


class AdminUpdateCredentials(BaseModel):
    current_password: str
    new_username: Optional[str] = None
    new_password: Optional[str] = None


# ---------- User management (admin only) ----------
class UserOut(BaseModel):
    id: int
    username: str
    role: str

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    username: str
    password: str
    role: str = "staff"  # "admin" | "staff"


# ---------- Branches ----------
class BranchOut(BaseModel):
    id: int
    name: str
    area_label: str
    address: str
    phone_primary: str
    phone_secondary: str
    hours: str
    is_main_branch: bool

    class Config:
        from_attributes = True


# ---------- Contact ----------
class ContactMessageIn(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    message: str


class ContactMessageOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    message: str
    created_time: datetime

    class Config:
        from_attributes = True


# ---------- Banquet inquiries ----------
class BanquetInquiryIn(BaseModel):
    name: str
    phone: str
    email: str = ""
    event_type: str = ""
    guest_count: int = 0
    preferred_date: str = ""
    branch_preference: str = ""
    message: str = ""


class BanquetInquiryOut(BaseModel):
    id: int
    name: str
    phone: str
    email: str
    event_type: str
    guest_count: int
    preferred_date: str
    branch_preference: str
    message: str
    created_time: datetime

    class Config:
        from_attributes = True


# ---------- Analytics ----------
class DashboardStats(BaseModel):
    date: str
    today_sales: float
    total_orders_today: int
    pending_orders: int
    cancelled_orders: int
    lost_orders: int
    total_loss: float
    most_ordered_food: Optional[str] = None


class RevenueStats(BaseModel):
    start_date: str
    end_date: str
    total_revenue: float
    total_orders: int
    completed_orders: int
    lost_orders: int
    total_loss: float
    rejected_orders: int
    avg_order_value: float
    revenue_by_type: dict
    orders: List[OrderOut]
