"use client";

import { useState } from "react";
import { OrderOut, NEXT_STATUS } from "@/lib/types";

const STATUS_ACTION_LABEL: Record<string, string> = {
  pending: "Accept",
  accepted: "Start cooking",
  cooking: "Mark ready",
};

function timeAgo(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso + "Z").getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins === 1) return "1 min ago";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

export default function OrderTicket({
  order,
  onAdvance,
  onReject,
  busy,
  isAdmin,
}: {
  order: OrderOut;
  onAdvance: (id: number, status: string) => void;
  onReject: (id: number) => void;
  busy: boolean;
  isAdmin: boolean;
}) {
  const next = NEXT_STATUS[order.status];
  const [showInfo, setShowInfo] = useState(false);
  const isReady = order.status === "ready";

  return (
    <div className="bg-white border border-clay/20 rounded-card px-4 py-3 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <p className="font-mono text-base font-semibold">#{order.id}</p>
            {order.tracking_id && (
              <span className="font-mono text-[11px] text-clay" title="Customer tracking ID">
                (track: {order.tracking_id})
              </span>
            )}
            <span
              className={`text-[10px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded ${
                order.order_type === "delivery"
                  ? "bg-chili/10 text-chili"
                  : "bg-sage/10 text-sage"
              }`}
            >
              {order.order_type}
            </span>
          </div>
          <p className="text-xs text-clay mt-0.5">{order.table_or_address || "Not specified"}</p>
        </div>
        <p className="text-[11px] font-mono text-clay/60">{timeAgo(order.created_time)}</p>
      </div>

      <ul className="mt-2.5 space-y-1 border-t border-dashed border-clay/25 pt-2">
        {order.items.map((it, i) => (
          <li key={i} className="text-sm flex justify-between gap-2">
            <span>
              <span className="font-mono text-xs text-clay mr-1.5">{it.qty}×</span>
              {it.food_name || `Item #${it.food_id}`}
            </span>
          </li>
        ))}
      </ul>
      {order.items.some((it) => it.special_instructions) && (
        <div className="mt-2 text-xs text-chili bg-chili/5 rounded px-2 py-1.5 space-y-0.5">
          {order.items
            .filter((it) => it.special_instructions)
            .map((it, i) => (
              <p key={i}>
                {it.food_name}: {it.special_instructions}
              </p>
            ))}
        </div>
      )}

      {isAdmin && (
        <div className="mt-2 border-t border-dashed border-clay/25 pt-2">
          <button
            onClick={() => setShowInfo((v) => !v)}
            className="text-xs font-medium text-ink/70 hover:text-ink underline underline-offset-2"
          >
            {showInfo ? "Hide customer info" : "Customer info"}
          </button>
          {showInfo && (
            <div className="mt-1.5 text-xs text-clay bg-clay/5 rounded px-2 py-1.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-medium text-ink">{order.customer_name || "Unknown customer"}</p>
                <p>{order.customer_phone || "No phone on file"}</p>
              </div>
              {order.customer_phone && (
                <a
                  href={`tel:${order.customer_phone}`}
                  className="text-xs font-medium bg-ink text-paper px-2.5 py-1 rounded-card hover:bg-ink/85 shrink-0"
                >
                  Call
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-dashed border-clay/25 pt-2.5">
        <p className="font-mono text-sm">₹{order.amount.toFixed(0)}</p>
        <div className="flex gap-2">
          {order.status === "pending" && (
            <button
              disabled={busy}
              onClick={() => onReject(order.id)}
              className="text-xs font-medium text-chili hover:underline disabled:opacity-40"
            >
              Reject
            </button>
          )}

          {isReady && (
            <>
              <button
                disabled={busy}
                onClick={() => onAdvance(order.id, "lost")}
                className="text-xs font-medium text-chili border border-chili/40 px-3 py-1.5 rounded-card hover:bg-chili/5 disabled:opacity-40"
                title={order.order_type === "delivery" ? "Delivery couldn't be completed" : "Customer didn't pick up"}
              >
                Lost
              </button>
              <button
                disabled={busy}
                onClick={() => onAdvance(order.id, "completed")}
                className="text-xs font-medium bg-ink text-paper px-3 py-1.5 rounded-card hover:bg-ink/85 disabled:opacity-40"
              >
                {order.order_type === "delivery" ? "Delivered" : "Picked up"}
              </button>
            </>
          )}

          {!isReady && next && (
            <button
              disabled={busy}
              onClick={() => onAdvance(order.id, next)}
              className="text-xs font-medium bg-ink text-paper px-3 py-1.5 rounded-card hover:bg-ink/85 disabled:opacity-40"
            >
              {STATUS_ACTION_LABEL[order.status] || "Advance"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
