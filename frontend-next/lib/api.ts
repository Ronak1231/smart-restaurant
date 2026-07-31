import {
  Food,
  OrderOut,
  RecommendRequest,
  RecommendResponse,
  Customer,
  CustomerRegisterPayload,
  CustomerLoginPayload,
  CustomerToken,
  Branch,
  ContactPayload,
  BanquetInquiryPayload,
} from "./types";

// Baked in at build time. Set NEXT_PUBLIC_API_BASE_URL before `next build`
// (see .env.local.example). Falls back to localhost for local dev.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const CUSTOMER_TOKEN_KEY = "tandoor_customer_token";

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function setCustomerToken(token: string) {
  window.localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
}

export function clearCustomerToken() {
  window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ---- Cold-start resilience ----
// Render's free tier spins the backend down after ~15 min idle, and the
// first request after that has to wait for it to boot back up (their own
// dashboard warns this can take 50+ seconds). During that window `fetch`
// doesn't get an HTTP response to reject on - it throws a network-level
// TypeError ("Failed to fetch") because nothing is listening on the port
// yet. That's a "the server isn't up YET" condition, not a real failure,
// so instead of surfacing it as an error immediately, retry with backoff
// for up to a minute before giving up for real.
const WAKE_RETRY_BUDGET_MS = 60_000;
const WAKE_RETRY_DELAYS_MS = [1000, 2000, 3000, 5000, 8000, 8000, 8000, 8000];

type WakeListener = (attempt: number) => void;
const wakeListeners = new Set<WakeListener>();

// Lets UI components (e.g. the menu page on first load) show "Waking up
// the kitchen…" instead of a hard error while a cold-start retry is in
// flight. Purely cosmetic - the retry loop runs regardless of listeners.
export function onWaking(listener: WakeListener): () => void {
  wakeListeners.add(listener);
  return () => wakeListeners.delete(listener);
}

function isNetworkError(err: unknown): boolean {
  // Browsers report a failed-to-connect fetch as a generic TypeError with
  // no HTTP status attached - that's distinct from ApiError (a real HTTP
  // response we got back and shouldn't blindly retry, e.g. a 401 or 400).
  return err instanceof TypeError;
}

async function fetchWithWakeRetry(url: string, options: RequestInit): Promise<Response> {
  const start = Date.now();
  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await fetch(url, options);
    } catch (err) {
      const elapsed = Date.now() - start;
      if (!isNetworkError(err) || elapsed >= WAKE_RETRY_BUDGET_MS) {
        throw err;
      }
      attempt += 1;
      wakeListeners.forEach((l) => l(attempt));
      const delay = WAKE_RETRY_DELAYS_MS[Math.min(attempt - 1, WAKE_RETRY_DELAYS_MS.length - 1)];
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetchWithWakeRetry(`${API_BASE_URL}${path}`, {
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
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        // FastAPI validation errors: detail is a list of {loc, msg, type}
        detail = body.detail.map((d: any) => d.msg).filter(Boolean).join("; ") || detail;
      } else if (body.detail) {
        detail = JSON.stringify(body.detail);
      }
    } catch {
      // response wasn't JSON — keep statusText
    }
    throw new ApiError(detail, res.status);
  }

  // 204 / empty body endpoints
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

// Same as `request`, but attaches the logged-in customer's bearer token.
// Every order-related call needs this - it's what makes an order "belong"
// to a customer and keeps one customer from ever seeing another's orders.
async function authedRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getCustomerToken();
  return request<T>(path, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
}

export const api = {
  getMenu: () => request<Food[]>("/menu"),

  recommend: (prefs: RecommendRequest) =>
    request<RecommendResponse>("/recommend", {
      method: "POST",
      body: JSON.stringify(prefs),
    }),

  // ---- Customer account ----
  register: (payload: CustomerRegisterPayload) =>
    request<CustomerToken>("/customer/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: CustomerLoginPayload) =>
    // Backend's schemas.CustomerLogin only has `email` + `password` fields
    // (see main.py: crud.get_customer_by_email(db, payload.email)). The
    // login form lets people type a phone OR email into one box as
    // `identifier`, so translate it to the field name the API expects.
    request<CustomerToken>("/customer/login", {
      method: "POST",
      body: JSON.stringify({ email: payload.identifier, password: payload.password }),
    }),

  me: () => authedRequest<Customer>("/customer/me"),

  // ---- Orders (require login) ----
  placeOrder: (order: {
    table_or_address: string;
    order_type: "pickup" | "delivery";
    items: { food_id: number; qty: number; special_instructions: string }[];
  }) =>
    authedRequest<OrderOut>("/order", {
      method: "POST",
      body: JSON.stringify(order),
    }),

  // Tracked by the customer-facing tracking_id (6+ digit code), never the
  // raw database id - and the backend only returns it if it belongs to you.
  trackOrder: (trackingId: string) => authedRequest<OrderOut>(`/order/${trackingId}`),

  getMyOrders: () => authedRequest<OrderOut[]>("/my/orders"),

  // ---- Public site content ----
  getBranches: () => request<Branch[]>("/branches"),

  submitContact: (payload: ContactPayload) =>
    request<{ id: number }>("/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  submitBanquetInquiry: (payload: BanquetInquiryPayload) =>
    request<{ id: number }>("/banquet-inquiry", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export { ApiError };
