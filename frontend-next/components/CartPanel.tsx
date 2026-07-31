"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, Tag, Trash2, Truck, UtensilsCrossed, CheckCircle2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useCustomerAuth } from "@/lib/customer-auth-context";
import { api, ApiError } from "@/lib/api";
import { Tab } from "./Header";
import AccountPanel from "./AccountPanel";

function EmptyCartIllustration() {
  return (
    <svg viewBox="0 0 160 160" className="w-40 h-40 mx-auto" aria-hidden="true">
      <circle cx="80" cy="80" r="76" fill="#5C7A5C" opacity="0.08" />
      <rect x="46" y="58" width="68" height="56" rx="10" fill="none" stroke="#8B5E3C" strokeWidth="3" opacity="0.5" />
      <path d="M58 58 V48 a22 22 0 0 1 44 0 v10" fill="none" stroke="#E8A33D" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <circle cx="70" cy="88" r="4" fill="#5C7A5C" opacity="0.6" />
      <circle cx="90" cy="88" r="4" fill="#5C7A5C" opacity="0.6" />
      <path d="M64 98 q16 12 32 0" fill="none" stroke="#C0392B" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export default function CartPanel({ onOrderPlaced }: { onOrderPlaced: (orderId: string, goTo: Tab) => void }) {
  const { lines, setQty, removeItem, setInstructions, clear, total } = useCart();
  const { customer, status: authStatus } = useCustomerAuth();
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [tableOrAddress, setTableOrAddress] = useState("");
  const [coupon, setCoupon] = useState("");
  const [placing, setPlacing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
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
      setConfirmed(true);
      // Brief success beat before handing off to the tracker, so the
      // confirmation actually registers instead of an instant tab-swap.
      window.setTimeout(() => {
        clear();
        setConfirmed(false);
        onOrderPlaced(order.tracking_id, "track");
      }, 1100);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not place the order.");
    } finally {
      setPlacing(false);
    }
  };

  if (confirmed) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <CheckCircle2 className="w-16 h-16 text-sage mx-auto animate-fade-up" />
        <p className="font-display text-2xl mt-4 animate-fade-up" style={{ animationDelay: "80ms" }}>
          Order confirmed!
        </p>
        <p className="text-clay text-sm mt-2 animate-fade-up" style={{ animationDelay: "160ms" }}>
          Taking you to order tracking&hellip;
        </p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="text-center py-16">
        <EmptyCartIllustration />
        <p className="font-display text-xl mt-2">Your cart is empty.</p>
        <p className="text-clay text-sm mt-2">Add something from the menu or try the AI pick.</p>
      </div>
    );
  }

  const CartLines = (
    <div className="space-y-3">
      {lines.map((l) => (
        <div key={l.food.id} className="glass rounded-glass p-4 flex gap-3 hover-lift">
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-base leading-tight">{l.food.name}</p>
              <span className="font-mono text-sm text-chili whitespace-nowrap">
                ₹{(l.food.price * l.qty).toFixed(0)}
              </span>
            </div>
            {authStatus === "authed" && (
              <input
                type="text"
                placeholder="Special instructions (optional)"
                value={l.special_instructions}
                onChange={(e) => setInstructions(l.food.id, e.target.value)}
                className="mt-2 w-full text-sm border border-clay/20 rounded-card px-2.5 py-1.5 bg-white/70 focus:outline-none focus:ring-2 focus:ring-saffron/40"
              />
            )}
            <div className="flex items-center gap-3 mt-2.5">
              <div className="flex items-center rounded-full bg-white/70 border border-clay/20 overflow-hidden">
                <button
                  className="px-2.5 py-1.5 hover:bg-clay/10 transition-colors"
                  onClick={() => setQty(l.food.id, l.qty - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono text-sm min-w-[1.5rem] text-center">{l.qty}</span>
                <button
                  className="px-2.5 py-1.5 hover:bg-clay/10 transition-colors"
                  onClick={() => setQty(l.food.id, l.qty + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                onClick={() => removeItem(l.food.id)}
                className="inline-flex items-center gap-1 text-xs text-clay hover:text-chili transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // Checking out requires an account, since orders are tied to it - this is
  // what keeps one customer from ever seeing another's order.
  if (authStatus !== "authed") {
    return (
      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        {CartLines}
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
    <div className="grid md:grid-cols-[1fr_340px] gap-8">
      {CartLines}

      <div className="glass rounded-glass p-5 h-fit sticky top-20 shadow-glass">
        <p className="font-mono text-xs uppercase tracking-[0.15em] text-clay/70 mb-3">
          Order Summary
        </p>

        <div className="flex items-baseline justify-between text-sm text-ink/70 mb-1">
          <span>Subtotal</span>
          <span className="font-mono">₹{total.toFixed(0)}</span>
        </div>
        <div className="flex items-baseline justify-between text-sm text-ink/50 mb-3">
          <span>Delivery / taxes</span>
          <span className="font-mono">Calculated at kitchen</span>
        </div>
        <div className="flex items-baseline justify-between pt-3 border-t border-clay/15 mb-4">
          <span className="text-sm font-medium">Total</span>
          <span className="font-mono text-xl text-chili">₹{total.toFixed(0)}</span>
        </div>

        {/* Coupon placeholder */}
        <div className="relative mb-4">
          <Tag className="w-4 h-4 text-clay absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            placeholder="Coupon code (coming soon)"
            disabled
            className="w-full border border-clay/20 rounded-card pl-9 pr-3 py-2 text-sm bg-white/40 placeholder:text-clay/50 disabled:cursor-not-allowed"
          />
        </div>

        {customer && (
          <p className="text-xs text-clay mb-3">
            Ordering as <span className="font-medium text-ink">{customer.name}</span>
          </p>
        )}

        <div className="space-y-2">
          <div className="flex rounded-card overflow-hidden border border-clay/20 text-sm">
            <button
              type="button"
              onClick={() => setOrderType("pickup")}
              className={`flex-1 py-2 inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-300 ${
                orderType === "pickup" ? "bg-gradient-saffron text-ink" : "bg-white/60 text-clay hover:text-ink"
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" /> Pickup
            </button>
            <button
              type="button"
              onClick={() => setOrderType("delivery")}
              className={`flex-1 py-2 inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-300 ${
                orderType === "delivery" ? "bg-gradient-saffron text-ink" : "bg-white/60 text-clay hover:text-ink"
              }`}
            >
              <Truck className="w-3.5 h-3.5" /> Delivery
            </button>
          </div>
          <input
            placeholder={orderType === "delivery" ? "Delivery address" : "Table number (optional)"}
            value={tableOrAddress}
            onChange={(e) => setTableOrAddress(e.target.value)}
            className="w-full border border-clay/20 rounded-card px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-saffron/40"
          />
        </div>

        {error && <p className="text-chili text-xs mt-2">{error}</p>}

        <button
          onClick={checkout}
          disabled={placing}
          className="mt-4 w-full py-3 rounded-card bg-gradient-saffron text-ink font-semibold shadow-glow hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:translate-y-0"
        >
          {placing ? "Placing order…" : `Place order · ₹${total.toFixed(0)}`}
        </button>
      </div>
    </div>
  );
}
