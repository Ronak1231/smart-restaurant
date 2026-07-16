"use client";

import { useState } from "react";
import Header, { Tab } from "@/components/Header";
import MenuGrid from "@/components/MenuGrid";
import RecommendQuiz from "@/components/RecommendQuiz";
import CartPanel from "@/components/CartPanel";
import OrderTracker from "@/components/OrderTracker";

export default function Home() {
  const [tab, setTab] = useState<Tab>("menu");
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);

  const handleOrderPlaced = (orderId: number, goTo: Tab) => {
    setLastOrderId(orderId);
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
      </div>
      <footer className="max-w-5xl mx-auto px-6 py-8 text-xs text-clay/70 border-t border-clay/10 mt-8">
        Tandoor &amp; Table — order ahead, skip the line.
      </footer>
    </main>
  );
}
