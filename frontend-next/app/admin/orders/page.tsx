"use client";

import { useEffect, useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { OrderOut, KITCHEN_STATUSES } from "@/lib/types";
import OrderTicket from "@/components/admin/OrderTicket";

const COLUMN_LABEL: Record<string, string> = {
  pending: "New",
  accepted: "Accepted",
  cooking: "Cooking",
  ready: "Ready",
  delivered: "Delivered",
};

export default function LiveOrdersPage() {
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showDelivered, setShowDelivered] = useState(false);
  const firstLoad = useRef(true);

  const load = async () => {
    try {
      const all = await adminApi.getOrders();
      setOrders(all);
      setError("");
    } catch {
      setError("Couldn't refresh orders — will retry shortly.");
    } finally {
      firstLoad.current = false;
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 6000);
    return () => clearInterval(id);
  }, []);

  const act = async (fn: () => Promise<unknown>, id: number) => {
    setBusyId(id);
    try {
      await fn();
      await load();
    } catch {
      setError("That update didn't go through. Try again.");
    } finally {
      setBusyId(null);
    }
  };

  const advance = (id: number, status: string) =>
    act(() => adminApi.updateOrderStatus(id, status), id);

  const reject = (id: number) => act(() => adminApi.updateOrderStatus(id, "rejected"), id);

  const columns = showDelivered
    ? KITCHEN_STATUSES
    : KITCHEN_STATUSES.filter((s) => s !== "delivered");

  return (
    <div className="px-6 md:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            Kitchen display
          </p>
          <h1 className="font-display text-4xl mt-1">Live orders</h1>
        </div>
        <label className="flex items-center gap-2 text-sm text-clay">
          <input
            type="checkbox"
            checked={showDelivered}
            onChange={(e) => setShowDelivered(e.target.checked)}
          />
          Show delivered
        </label>
      </div>

      {error && <p className="text-chili text-sm mt-3">{error}</p>}

      {firstLoad.current ? (
        <p className="text-clay mt-8">Loading…</p>
      ) : (
        <div
          className="mt-8 grid gap-4"
          style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(230px, 1fr))` }}
        >
          {columns.map((status) => {
            const inColumn = orders.filter((o) => o.status === status);
            return (
              <div key={status} className="min-w-0">
                <div className="flex items-center justify-between mb-3 px-1">
                  <p className="font-mono text-xs uppercase tracking-[0.15em] text-clay/70">
                    {COLUMN_LABEL[status]}
                  </p>
                  <span className="font-mono text-xs text-clay/50">{inColumn.length}</span>
                </div>
                <div className="space-y-3">
                  {inColumn.length === 0 && (
                    <p className="text-xs text-clay/40 px-1">No orders</p>
                  )}
                  {inColumn.map((o) => (
                    <OrderTicket
                      key={o.id}
                      order={o}
                      onAdvance={advance}
                      onReject={reject}
                      busy={busyId === o.id}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
