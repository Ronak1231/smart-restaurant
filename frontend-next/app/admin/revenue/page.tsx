"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { RevenueStats } from "@/lib/types";
import StatCard from "@/components/admin/StatCard";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

const ORDER_TYPE_LABEL: Record<string, string> = {
  pickup: "Pickup",
  delivery: "Delivery",
};

const STATUS_BADGE: Record<string, string> = {
  completed: "bg-sage/10 text-sage",
  lost: "bg-chili/10 text-chili",
  rejected: "bg-clay/10 text-clay",
  pending: "bg-saffron/10 text-saffron",
  accepted: "bg-saffron/10 text-saffron",
  cooking: "bg-saffron/10 text-saffron",
  ready: "bg-saffron/10 text-saffron",
};

export default function RevenuePage() {
  const [startDate, setStartDate] = useState(todayStr());
  const [endDate, setEndDate] = useState(todayStr());
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const isToday = startDate === todayStr() && endDate === todayStr();

  const load = async () => {
    try {
      const s = await adminApi.revenue(startDate, endDate);
      setStats(s);
      setError("");
    } catch {
      setError("Couldn't load revenue data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (!isToday) return;
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  const setToday = () => {
    setStartDate(todayStr());
    setEndDate(todayStr());
  };

  return (
    <div className="px-6 md:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            Revenue detail
          </p>
          <h1 className="font-display text-4xl mt-1">Revenue</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-clay flex items-center gap-1.5">
            From
            <input
              type="date"
              value={startDate}
              max={todayStr()}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-clay/25 rounded-card px-2.5 py-1.5 text-sm bg-white/60"
            />
          </label>
          <label className="text-xs text-clay flex items-center gap-1.5">
            To
            <input
              type="date"
              value={endDate}
              max={todayStr()}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-clay/25 rounded-card px-2.5 py-1.5 text-sm bg-white/60"
            />
          </label>
          {!isToday && (
            <button onClick={setToday} className="text-xs font-medium text-chili hover:underline">
              Today
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-chili text-sm mt-4">{error}</p>}

      {loading ? (
        <p className="text-clay mt-8">Loading…</p>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <StatCard label="Total revenue" value={`₹${stats.total_revenue.toFixed(0)}`} accent="saffron" />
            <StatCard label="Completed orders" value={stats.completed_orders} accent="sage" />
            <StatCard label="Avg. order value" value={`₹${stats.avg_order_value.toFixed(0)}`} />
            <StatCard label="Total orders" value={stats.total_orders} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <StatCard label="Lost orders" value={stats.lost_orders} accent="chili" />
            <StatCard label="Total loss" value={`₹${stats.total_loss.toFixed(0)}`} accent="chili" />
            <StatCard label="Rejected" value={stats.rejected_orders} />
            <StatCard
              label="Delivery vs Pickup"
              value={`₹${(stats.revenue_by_type.delivery || 0).toFixed(0)} / ₹${(stats.revenue_by_type.pickup || 0).toFixed(0)}`}
            />
          </div>

          <div className="mt-10">
            <h2 className="font-display text-2xl mb-4">Order detail</h2>
            {stats.orders.length === 0 ? (
              <p className="text-clay text-sm">No orders in this range.</p>
            ) : (
              <div className="border border-clay/15 rounded-card bg-white/40 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b border-clay/15 text-clay/70">
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide">Order</th>
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide">Time</th>
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide">Customer</th>
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide">Type</th>
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide">Status</th>
                      <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.orders.map((o) => (
                      <tr key={o.id} className="border-b border-clay/10 last:border-0">
                        <td className="px-4 py-2.5 font-mono">#{o.id}</td>
                        <td className="px-4 py-2.5 text-clay">
                          {new Date(o.created_time + "Z").toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-4 py-2.5">
                          <p>{o.customer_name || "—"}</p>
                          <p className="text-xs text-clay">{o.customer_phone}</p>
                        </td>
                        <td className="px-4 py-2.5 text-clay">{ORDER_TYPE_LABEL[o.order_type] || o.order_type}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`text-[10px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded ${
                              STATUS_BADGE[o.status] || "bg-clay/10 text-clay"
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono">₹{o.amount.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
