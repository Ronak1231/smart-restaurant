"use client";

import { useEffect, useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { OrderOut, KITCHEN_STATUSES } from "@/lib/types";
import OrderTicket from "@/components/admin/OrderTicket";

const COLUMN_LABEL: Record<string, string> = {
  pending: "New",
  accepted: "Accepted",
  cooking: "Cooking",
  ready: "Ready",
  completed: "Completed",
  lost: "Lost",
};

export default function LiveOrdersPage() {
  const { isAdmin } = useAdminAuth();
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showLost, setShowLost] = useState(false);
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

  const columns = KITCHEN_STATUSES.filter((s) => {
    if (s === "completed") return showCompleted;
    if (s === "lost") return showLost;
    return true;
  });

  return (
    <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            Kitchen display
          </p>
          <h1 className="font-display text-3xl sm:text-4xl mt-1">Live orders</h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2 text-sm text-clay">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
            />
            Show completed
          </label>
          <label className="flex items-center gap-2 text-sm text-clay">
            <input
              type="checkbox"
              checked={showLost}
              onChange={(e) => setShowLost(e.target.checked)}
            />
            Show lost
          </label>
        </div>
      </div>

      {error && <p className="text-chili text-sm mt-3">{error}</p>}

      {firstLoad.current ? (
        <p className="text-clay mt-8">Loading…</p>
      ) : (
        <>
          {/* Phones / small tablets: quick jump strip, since queues sit side by side below and scroll horizontally. */}
          <div className="mt-6 flex gap-1 overflow-x-auto pb-1 lg:hidden -mx-4 px-4 sm:mx-0 sm:px-0">
            {columns.map((status) => (
              <button
                key={status}
                onClick={() =>
                  document
                    .getElementById(`col-${status}`)
                    ?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" })
                }
                className="shrink-0 font-mono text-xs uppercase tracking-[0.1em] text-clay/70 px-3 py-1.5 rounded-card border border-clay/20 hover:bg-clay/5"
              >
                {COLUMN_LABEL[status]} · {orders.filter((o) => o.status === status).length}
              </button>
            ))}
          </div>

          <div
            className="
              mt-4 -mx-4 px-4 sm:mx-0 sm:px-0
              flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 pb-4
              lg:grid lg:gap-4 lg:overflow-visible lg:snap-none lg:pb-0
            "
            style={{
              gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
            }}
          >
            {columns.map((status) => {
              const inColumn = orders.filter((o) => o.status === status);
              return (
                <div
                  key={status}
                  id={`col-${status}`}
                  className="min-w-[82vw] sm:min-w-[320px] lg:min-w-0 shrink-0 lg:shrink snap-start scroll-mt-4"
                >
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
                        isAdmin={isAdmin}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
