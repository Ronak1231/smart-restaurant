"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { DashboardStats, OrderOut } from "@/lib/types";
import StatCard from "@/components/admin/StatCard";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pending, setPending] = useState<OrderOut[]>([]);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayStr());

  const isToday = selectedDate === todayStr();

  const load = async () => {
    try {
      const [s, orders] = await Promise.all([
        adminApi.dashboard(selectedDate),
        adminApi.getOrders("pending"),
      ]);
      setStats(s);
      setPending(orders.slice(0, 5));
      setError("");
    } catch {
      setError("Couldn't load dashboard data. Retrying…");
    }
  };

  useEffect(() => {
    load();
    // Only auto-refresh while looking at today's live numbers.
    if (!isToday) return;
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
            {isToday ? "Today at a glance" : "Selected day at a glance"}
          </p>
          <h1 className="font-display text-4xl mt-1">Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            max={todayStr()}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-clay/25 rounded-card px-3 py-1.5 text-sm bg-white/60"
          />
          {!isToday && (
            <button
              onClick={() => setSelectedDate(todayStr())}
              className="text-xs font-medium text-chili hover:underline"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-chili text-sm mt-4">{error}</p>}

      {!stats ? (
        <p className="text-clay mt-8">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <StatCard label={isToday ? "Today's sales" : "Sales"} value={`₹${stats.today_sales.toFixed(0)}`} accent="saffron" />
            <StatCard label="Orders" value={stats.total_orders_today} />
            <StatCard label="Pending" value={stats.pending_orders} accent="chili" />
            <StatCard label="Cancelled" value={stats.cancelled_orders} />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <StatCard label="Lost orders" value={stats.lost_orders} accent="chili" />
            <StatCard label="Total loss" value={`₹${stats.total_loss.toFixed(0)}`} accent="chili" />
          </div>

          <div className="mt-6 border border-clay/15 rounded-card bg-white/40 px-5 py-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-clay/70">
              Bestseller {isToday ? "today" : "on this day"}
            </p>
            <p className="font-display text-2xl mt-1.5">
              {stats.most_ordered_food || "No orders yet"}
            </p>
          </div>
        </>
      )}

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">Waiting on the kitchen</h2>
          <Link href="/admin/orders" className="text-sm font-medium text-chili hover:underline">
            View live orders →
          </Link>
        </div>

        {pending.length === 0 ? (
          <p className="text-clay mt-4 text-sm">Nothing pending right now — the queue is clear.</p>
        ) : (
          <div className="mt-4 divide-y divide-clay/10 border border-clay/15 rounded-card bg-white/40">
            {pending.map((o) => (
              <div key={o.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="font-mono text-sm">
                    #{o.id} · {o.table_or_address || "No table given"}
                  </p>
                  <p className="text-xs text-clay mt-0.5">
                    {o.items.length} item{o.items.length !== 1 ? "s" : ""} · ₹{o.amount.toFixed(0)}
                  </p>
                </div>
                <span className="text-xs font-mono uppercase tracking-wide text-chili">
                  pending
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
