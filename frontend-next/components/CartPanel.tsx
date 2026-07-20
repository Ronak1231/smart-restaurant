"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useCustomerAuth } from "@/lib/customer-auth-context";
import { api, ApiError } from "@/lib/api";
import { Tab } from "./Header";
import AccountPanel from "./AccountPanel";

export default function CartPanel({ onOrderPlaced }: { onOrderPlaced: (orderId: string, goTo: Tab) => void }) {
  const { lines, setQty, removeItem, setInstructions, clear, total } = useCart();
  const { customer, status: authStatus } = useCustomerAuth();
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [tableOrAddress, setTableOrAddress] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prefill the delivery address from the account once we know who's ordering.
  useEffect(() => {
    if (customer?.address && orderType === "delivery" && !tableOrAddress) {
      setTableOrAddress(customer.address);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer, orderType]);

  const checkout = async () => {
    setError(null);
    if (orderType === "delivery" && !tableOrAddress.trim()) {
      setError("Please enter a delivery address.");
      return;
    }
    setPlacing(true);
    try {
      const order = await api.placeOrder({
        table_or_address: tableOrAddress,
        order_type: orderType,
        items: lines.map((l) => ({
          food_id: l.food.id,
          qty: l.qty,
          special_instructions: l.special_instructions,
        })),
      });
      clear();
      onOrderPlaced(order.tracking_id, "track");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not place the order.");
    } finally {
      setPlacing(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="font-display text-xl">Your cart is empty.</p>
        <p className="text-clay text-sm mt-2">Add something from the menu or try the AI pick.</p>
      </div>
    );
  }

  // Checking out requires an account, since orders are tied to it - this is
  // what keeps one customer from ever seeing another's order.
  if (authStatus !== "authed") {
    return (
      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.food.id} className="border border-clay/20 rounded-card p-3 flex gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{l.food.name}</p>
                  <span className="font-mono text-sm text-chili">
                    ₹{(l.food.price * l.qty).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="text-sm text-clay mb-3">
            Log in or create an account to place this order.
          </p>
          <AccountPanel />
        </div>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-8">
      <div className="space-y-3">
        {lines.map((l) => (
          <div key={l.food.id} className="border border-clay/20 rounded-card p-3 flex gap-3">
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-medium">{l.food.name}</p>
                <span className="font-mono text-sm text-chili">
                  ₹{(l.food.price * l.qty).toFixed(0)}
                </span>
              </div>
              <input
                type="text"
                placeholder="Special instructions (optional)"
                value={l.special_instructions}
                onChange={(e) => setInstructions(l.food.id, e.target.value)}
                className="mt-2 w-full text-sm border border-clay/20 rounded-card px-2 py-1 bg-white/60"
              />
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center border border-clay/30 rounded-card">
                  <button
                    className="px-2 py-0.5"
                    onClick={() => setQty(l.food.id, l.qty - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="px-2 font-mono text-sm">{l.qty}</span>
                  <button
                    className="px-2 py-0.5"
                    onClick={() => setQty(l.food.id, l.qty + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeItem(l.food.id)}
                  className="text-xs text-clay hover:text-chili"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border border-clay/20 rounded-card p-4 h-fit sticky top-4">
        <div className="flex items-baseline justify-between mb-4">
          <span className="text-sm text-clay">Total</span>
          <span className="font-mono text-xl text-chili">₹{total.toFixed(0)}</span>
        </div>
        {customer && (
          <p className="text-xs text-clay mb-2">
            Ordering as <span className="font-medium text-ink">{customer.name}</span>
          </p>
        )}
        <div className="space-y-2">
          <div className="flex border border-clay/30 rounded-card overflow-hidden text-sm">
            {(["pickup", "delivery"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setOrderType(t)}
                className={`flex-1 py-2 font-medium capitalize transition-colors ${
                  orderType === t
                    ? "bg-chili text-paper"
                    : "bg-white/60 text-clay hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            placeholder={orderType === "delivery" ? "Delivery address" : "Table number (optional)"}
            value={tableOrAddress}
            onChange={(e) => setTableOrAddress(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
        </div>
        {error && <p className="text-chili text-xs mt-2">{error}</p>}
        <button
          onClick={checkout}
          disabled={placing}
          className="mt-3 w-full py-2.5 rounded-card bg-chili text-paper font-medium hover:bg-chili/90 disabled:opacity-50"
        >
          {placing ? "Placing order…" : "Place order"}
        </button>
      </div>
    </div>
  );
}
