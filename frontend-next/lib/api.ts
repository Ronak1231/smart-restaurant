import {
  Food,
  OrderOut,
  RecommendRequest,
  RecommendResponse,
} from "./types";

// Baked in at build time. Set NEXT_PUBLIC_API_BASE_URL before `next build`
// (see .env.local.example). Falls back to localhost for local dev.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      // response wasn't JSON — keep statusText
    }
    throw new ApiError(detail, res.status);
  }

  // 204 / empty body endpoints
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const api = {
  getMenu: () => request<Food[]>("/menu"),

  recommend: (prefs: RecommendRequest) =>
    request<RecommendResponse>("/recommend", {
      method: "POST",
      body: JSON.stringify(prefs),
    }),

  placeOrder: (order: {
    name: string;
    phone: string;
    table_or_address: string;
    order_type: "pickup" | "delivery";
    items: { food_id: number; qty: number; special_instructions: string }[];
  }) =>
    request<OrderOut>("/order", {
      method: "POST",
      body: JSON.stringify(order),
    }),

  trackOrder: (orderId: number) => request<OrderOut>(`/order/${orderId}`),
};

export { ApiError };
