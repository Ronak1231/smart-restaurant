import { API_BASE_URL, ApiError } from "./api";
import { AdminMe, DashboardStats, Food, FoodInput, OrderOut, RevenueStats, StaffUser, StaffUserCreate } from "./types";

const TOKEN_KEY = "tandoor_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        detail = body.detail.map((d: any) => d.msg).filter(Boolean).join("; ") || detail;
      } else if (body.detail) {
        detail = JSON.stringify(body.detail);
      }
    } catch {
      // not JSON
    }
    throw new ApiError(detail, res.status);
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const adminApi = {
  login: (username: string, password: string) =>
    adminRequest<{ access_token: string; token_type: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  me: () => adminRequest<AdminMe>("/admin/me"),

  updateAccount: (payload: { current_password: string; new_username?: string; new_password?: string }) =>
    adminRequest<{ access_token: string; token_type: string }>("/admin/account", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  dashboard: (date?: string) =>
    adminRequest<DashboardStats>(`/admin/dashboard${date ? `?date=${date}` : ""}`),

  revenue: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);
    const qs = params.toString();
    return adminRequest<RevenueStats>(`/admin/revenue${qs ? `?${qs}` : ""}`);
  },

  getOrders: (status?: string) =>
    adminRequest<OrderOut[]>(`/admin/orders${status ? `?status=${status}` : ""}`),

  updateOrderStatus: (orderId: number, status: string) =>
    adminRequest<OrderOut>(`/admin/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  getFullMenu: () => adminRequest<Food[]>("/admin/menu"),

  addFood: (food: FoodInput) =>
    adminRequest<Food>("/admin/menu", {
      method: "POST",
      body: JSON.stringify(food),
    }),

  updateFood: (foodId: number, food: FoodInput) =>
    adminRequest<Food>(`/admin/menu/${foodId}`, {
      method: "PUT",
      body: JSON.stringify(food),
    }),

  toggleStock: (foodId: number, inStock: boolean) =>
    adminRequest<Food>(`/admin/menu/${foodId}/stock?in_stock=${inStock}`, {
      method: "PUT",
    }),

  deleteFood: (foodId: number) =>
    adminRequest<{ deleted: boolean; food_id: number }>(`/admin/menu/${foodId}`, {
      method: "DELETE",
    }),

  // ---- User management (admin only) ----
  listUsers: () => adminRequest<StaffUser[]>("/admin/users"),

  createUser: (payload: StaffUserCreate) =>
    adminRequest<StaffUser>("/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteUser: (userId: number) =>
    adminRequest<{ deleted: boolean; user_id: number }>(`/admin/users/${userId}`, {
      method: "DELETE",
    }),
};
