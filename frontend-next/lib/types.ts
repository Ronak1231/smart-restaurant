export interface Food {
  id: number;
  name: string;
  category: string;
  cuisine: string;
  price: number;
  veg: boolean;
  spice_level: string;
  meal_type: string;
  protein: string;
  description: string;
  image_url: string;
  in_stock: boolean;
}

export interface CartLine {
  food: Food;
  qty: number;
  special_instructions: string;
}

export interface OrderItemOut {
  food_id: number;
  food_name?: string;
  qty: number;
  price: number;
  special_instructions: string;
}

export interface OrderOut {
  id: number;
  tracking_id: string;
  status: string;
  amount: number;
  table_or_address: string;
  order_type: "pickup" | "delivery";
  created_time: string;
  items: OrderItemOut[];
  customer_name: string;
  customer_phone: string;
}

export interface Branch {
  id: number;
  name: string;
  area_label: string;
  address: string;
  phone_primary: string;
  phone_secondary: string;
  hours: string;
  is_main_branch: boolean;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface BanquetInquiryPayload {
  name: string;
  phone: string;
  email: string;
  event_type: string;
  guest_count: number;
  preferred_date: string;
  branch_preference: string;
  message: string;
}

export const ORDER_TYPE_LABEL: Record<string, string> = {
  pickup: "Pickup",
  delivery: "Delivery",
};

export interface RecommendRequest {
  phone?: string;
  veg?: boolean | null;
  cuisine?: string | null;
  spice_level?: string | null;
  meal_type?: string | null;
  budget?: number | null;
  protein?: string | null;
  allergies?: string;
}

export interface RecommendResponse {
  recommended: Food[];
  estimated_cost: number;
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "Order received",
  accepted: "Accepted by kitchen",
  cooking: "Being cooked",
  ready: "Ready for pickup / serving",
  completed: "Completed",
  lost: "Lost (not picked up / delivered)",
  rejected: "Rejected",
};

// ---------- Admin ----------
export interface AdminMe {
  username: string;
  role: "admin" | "staff";
}

export interface StaffUser {
  id: number;
  username: string;
  role: "admin" | "staff";
}

export interface StaffUserCreate {
  username: string;
  password: string;
  role: "admin" | "staff";
}

export interface DashboardStats {
  date: string;
  today_sales: number;
  total_orders_today: number;
  pending_orders: number;
  cancelled_orders: number;
  lost_orders: number;
  total_loss: number;
  most_ordered_food: string | null;
}

export interface RevenueStats {
  start_date: string;
  end_date: string;
  total_revenue: number;
  total_orders: number;
  completed_orders: number;
  lost_orders: number;
  total_loss: number;
  rejected_orders: number;
  avg_order_value: number;
  revenue_by_type: Record<string, number>;
  orders: OrderOut[];
}

export interface FoodInput {
  name: string;
  category: string;
  cuisine: string;
  price: number;
  veg: boolean;
  spice_level: string;
  meal_type: string;
  protein: string;
  description: string;
  image_url: string;
  in_stock: boolean;
}

// ---------- Customer accounts ----------
export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  address: string;
}

export interface CustomerRegisterPayload {
  name: string;
  phone: string;
  email: string;
  address: string;
  password: string;
}

export interface CustomerLoginPayload {
  identifier: string; // phone or email
  password: string;
}

export interface CustomerToken {
  access_token: string;
  token_type: string;
  customer: Customer;
}

export const KITCHEN_STATUSES = [
  "pending",
  "accepted",
  "cooking",
  "ready",
  "completed",
  "lost",
] as const;

// "ready" is intentionally not mapped to a single next status — once an order
// is ready it branches into two outcomes (completed / lost), handled directly
// in the UI rather than through a single "advance" action.
export const NEXT_STATUS: Record<string, string | null> = {
  pending: "accepted",
  accepted: "cooking",
  cooking: "ready",
  ready: null,
  completed: null,
  lost: null,
  rejected: null,
};
