"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { OrderOut, ORDER_STATUS_LABEL, ORDER_TYPE_LABEL } from "@/lib/types";

const STAGES = ["pending", "accepted", "cooking", "ready", "delivered"];

export default function OrderTracker({ initialOrderId }: { initialOrderId: number | null }) {
  const [orderIdInput, setOrderIdInput] = useState(initialOrderId ? String(initialOrderId) : "");
  const [order, setOrder] = useState<OrderOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const o = await api.trackOrder(id);
      setOrder(o);
    } catch (e) {
      setOrder(null);
      setError(e instanceof ApiError ? e.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) fetchOrder(initialOrderId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId]);

  // Poll every 8s while an order is loaded and not in a terminal state.
  useEffect(() => {
    if (!order || ["delivered", "rejected"].includes(order.status)) return;
    const t = setInterval(() => fetchOrder(order.id), 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id, order?.status]);

  const stageIndex = order ? STAGES.indexOf(order.status) : -1;

  return (
    <div className="max-w-xl">
      <div className="flex gap-2">
        <input
          value={orderIdInput}
          onChange={(e) => setOrderIdInput(e.target.value)}
          placeholder="Order ID"
          className="flex-1 border border-clay/30 rounded-card px-3 py-2 bg-white/60"
        />
        <button
          onClick={() => orderIdInput && fetchOrder(Number(orderIdInput))}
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
            <h3 className="font-display text-xl">Order #{order.id}</h3>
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
    </div>
  );
}
