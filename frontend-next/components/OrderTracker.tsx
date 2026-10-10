"use client";

import { useEffect, useState } from "react";
import { Check, Search } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useCustomerAuth } from "@/lib/customer-auth-context";
import { OrderOut, ORDER_STATUS_LABEL, ORDER_TYPE_LABEL } from "@/lib/types";
import AccountPanel from "./AccountPanel";

const STAGES = ["pending", "accepted", "cooking", "ready", "completed"];
const STAGE_LABEL: Record<string, string> = {
  pending: "Received",
  accepted: "Accepted",
  cooking: "Cooking",
  ready: "Ready",
  completed: "Done",
};

export default function OrderTracker({ initialOrderId }: { initialOrderId: string | null }) {
  const { status: authStatus } = useCustomerAuth();
  const [trackingInput, setTrackingInput] = useState(initialOrderId || "");
  const [order, setOrder] = useState<OrderOut | null>(null);
  const [myOrders, setMyOrders] = useState<OrderOut[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (trackingId: string) => {
    setLoading(true);
    setError(null);
    try {
      const o = await api.trackOrder(trackingId);
      setOrder(o);
    } catch (e) {
      setOrder(null);
      setError(e instanceof ApiError ? e.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const orders = await api.getMyOrders();
      setMyOrders(orders);
    } catch {
      // non-fatal — the search box still works even if history fails to load
    }
  };

  useEffect(() => {
    if (authStatus !== "authed") return;
    if (initialOrderId) fetchOrder(initialOrderId);
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus, initialOrderId]);

  // Poll every 8s while an order is loaded and not in a terminal state.
  useEffect(() => {
    if (!order || ["completed", "lost", "rejected"].includes(order.status)) return;
    const t = setInterval(() => fetchOrder(order.tracking_id), 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.tracking_id, order?.status]);

  if (authStatus !== "authed") {
    return (
      <div className="max-w-xl">
        <p className="text-sm text-clay mb-3">
          Log in to track your orders — this keeps your orders private to your account.
        </p>
        <AccountPanel />
      </div>
    );
  }

  const stageIndex = order ? STAGES.indexOf(order.status) : -1;

  return (
    <div className="max-w-xl">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-clay absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Tracking ID (e.g. 384210)"
            className="w-full glass rounded-card pl-10 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron/40"
          />
        </div>
        <button
          onClick={() => trackingInput.trim() && fetchOrder(trackingInput.trim())}
          disabled={loading}
          className="px-5 py-2.5 rounded-card bg-gradient-saffron text-ink font-semibold shadow-glow hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:translate-y-0"
        >
          {loading ? "Tracking…" : "Track"}
        </button>
      </div>

      {error && <p className="text-chili text-sm mt-3">{error}</p>}

      {order && (
        <div className="mt-6 glass rounded-glass p-5 shadow-glass animate-fade-up">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-xl">Order #{order.tracking_id}</h3>
            <span className="font-mono text-chili">₹{order.amount.toFixed(0)}</span>
          </div>
          <p className="text-clay text-sm mt-1">
            {ORDER_TYPE_LABEL[order.order_type] || order.order_type}
            {order.table_or_address ? ` · ${order.table_or_address}` : ""}
          </p>

          {order.status === "rejected" ? (
            <p className="mt-4 text-chili font-medium">This order was rejected.</p>
          ) : order.status === "lost" ? (
            <p className="mt-4 text-chili font-medium">This order was marked as lost.</p>
          ) : (
            <div className="mt-6 flex items-start">
              {STAGES.map((s, i) => {
                const done = i < stageIndex;
                const current = i === stageIndex;
                return (
                  <div key={s} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono transition-all duration-300 ${
                          done
                            ? "bg-sage text-paper"
                            : current
                            ? "bg-gradient-saffron text-ink shadow-glow animate-fade-in"
                            : "bg-clay/15 text-clay"
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                      </div>
                      <span className="text-[11px] text-clay/70 whitespace-nowrap">
                        {STAGE_LABEL[s]}
                      </span>
                    </div>
                    {i < STAGES.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 mb-4 transition-colors duration-500 ${
                          i < stageIndex ? "bg-sage" : "bg-clay/20"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-sm font-medium mt-3">{ORDER_STATUS_LABEL[order.status] || order.status}</p>

          <ul className="mt-4 space-y-1 text-sm text-ink/80 divide-y divide-clay/10">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between py-1.5">
                <span>
                  {it.qty}× {it.food_name || `Item #${it.food_id}`}
                </span>
                <span className="font-mono">₹{(it.price * it.qty).toFixed(0)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {myOrders.length > 0 && (
        <div className="mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-clay/70 mb-3">
            Your recent orders
          </p>
          <div className="space-y-2">
            {myOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setTrackingInput(o.tracking_id);
                  fetchOrder(o.tracking_id);
                }}
                className="w-full flex items-center justify-between glass rounded-card px-3 py-2.5 text-sm hover-lift"
              >
                <span className="font-mono">#{o.tracking_id}</span>
                <span className="text-clay">{ORDER_STATUS_LABEL[o.status] || o.status}</span>
                <span className="font-mono text-chili">₹{o.amount.toFixed(0)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
