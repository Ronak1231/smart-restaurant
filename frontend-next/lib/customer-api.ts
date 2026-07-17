import { API_BASE_URL, ApiError } from "./api";
import { CustomerOut, CustomerRegisterInput, OrderOut } from "./types";

const TOKEN_KEY = "tandoor_customer_token";

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setCustomerToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearCustomerToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

async function customerRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getCustomerToken();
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
      detail = body.detail || detail;
    } catch {
      // not JSON
    }
    throw new ApiError(detail, res.status);
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const customerApi = {
  register: (payload: CustomerRegisterInput) =>
    customerRequest<{ access_token: string; token_type: string }>("/customer/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (email: string, password: string) =>
    customerRequest<{ access_token: string; token_type: string }>("/customer/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: () => customerRequest<CustomerOut>("/customer/me"),

  myOrders: () => customerRequest<OrderOut[]>("/customer/orders"),

  placeOrder: (order: {
    table_or_address: string;
    order_type: "pickup" | "delivery";
    items: { food_id: number; qty: number; special_instructions: string }[];
  }) =>
    customerRequest<OrderOut>("/order", {
      method: "POST",
      body: JSON.stringify(order),
    }),

  trackOrder: (trackingId: string) => customerRequest<OrderOut>(`/order/${trackingId}`),
};

export { ApiError };
