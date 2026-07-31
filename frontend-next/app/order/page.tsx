"use client";

import { useState } from "react";
import Link from "next/link";
import Header, { Tab } from "@/components/Header";
import MenuGrid from "@/components/MenuGrid";
import RecommendQuiz from "@/components/RecommendQuiz";
import CartPanel from "@/components/CartPanel";
import OrderTracker from "@/components/OrderTracker";
import AccountPanel from "@/components/AccountPanel";

export default function OrderPage() {
  const [tab, setTab] = useState<Tab>("menu");
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  const handleOrderPlaced = (trackingId: string, goTo: Tab) => {
    setLastOrderId(trackingId);
    setTab(goTo);
  };

  return (
    <main>
      <Header active={tab} onChange={setTab} />
      <div className="max-w-5xl mx-auto px-6 py-8">
        {tab === "menu" && <MenuGrid />}
        {tab === "recommend" && <RecommendQuiz />}
        {tab === "cart" && <CartPanel onOrderPlaced={handleOrderPlaced} />}
        {tab === "track" && <OrderTracker initialOrderId={lastOrderId} />}
        {tab === "account" && <AccountPanel />}
      </div>
      <footer className="max-w-5xl mx-auto px-6 py-8 text-xs text-clay/70 border-t border-clay/10 mt-8 flex items-center justify-between">
        <Link href="/" className="hover:text-clay underline-offset-2 hover:underline">
          &larr; Back to site
        </Link>
        <a href="/admin/login" className="hover:text-clay underline-offset-2 hover:underline">
          Staff login
        </a>
      </footer>
    </main>
  );
}
