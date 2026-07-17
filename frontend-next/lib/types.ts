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
  status: string;
  amount: number;
  table_or_address: string;
  order_type: "pickup" | "delivery";
  created_time: string;
  items: OrderItemOut[];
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
  delivered: "Delivered",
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
  today_sales: number;
  total_orders_today: number;
  pending_orders: number;
  cancelled_orders: number;
  most_ordered_food: string | null;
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

export const KITCHEN_STATUSES = [
  "pending",
  "accepted",
  "cooking",
  "ready",
  "delivered",
] as const;

export const NEXT_STATUS: Record<string, string | null> = {
  pending: "accepted",
  accepted: "cooking",
  cooking: "ready",
  ready: "delivered",
  delivered: null,
  rejected: null,
};
