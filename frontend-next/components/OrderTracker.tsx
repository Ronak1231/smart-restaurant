"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useCustomerAuth } from "@/lib/customer-auth-context";
import { OrderOut, ORDER_STATUS_LABEL, ORDER_TYPE_LABEL } from "@/lib/types";
import AccountPanel from "./AccountPanel";

const STAGES = ["pending", "accepted", "cooking", "ready", "completed"];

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
        <input
          value={trackingInput}
          onChange={(e) => setTrackingInput(e.target.value)}
          placeholder="Tracking ID (e.g. 384210)"
          className="flex-1 border border-clay/30 rounded-card px-3 py-2 bg-white/60"
        />
        <button
          onClick={() => trackingInput.trim() && fetchOrder(trackingInput.trim())}
          disabled={loading}
          className="px-4 py-2 rounded-card bg-ink text-paper font-medium disabled:opacity-50"
        >
          Track
        </button>
      </div>

      {error && <p className="text-chili text-sm mt-3">{error}</p>}

      {order && (
        <div className="mt-6 border border-clay/20 rounded-card p-5">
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
          ) : (
            <div className="mt-5 flex items-center">
              {STAGES.map((s, i) => (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      i <= stageIndex ? "bg-saffron" : "bg-clay/20"
                    }`}
                  />
                  {i < STAGES.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 ${
                        i < stageIndex ? "bg-saffron" : "bg-clay/20"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="text-sm font-medium mt-2">{ORDER_STATUS_LABEL[order.status] || order.status}</p>

          <ul className="mt-4 space-y-1 text-sm text-ink/80">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between">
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
                className="w-full flex items-center justify-between border border-clay/20 rounded-card px-3 py-2 text-sm hover:bg-clay/5"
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
