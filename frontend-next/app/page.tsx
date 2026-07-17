"use client";

import { useState } from "react";
import Header, { Tab } from "@/components/Header";
import MenuGrid from "@/components/MenuGrid";
import RecommendQuiz from "@/components/RecommendQuiz";
import CartPanel from "@/components/CartPanel";
import OrderTracker from "@/components/OrderTracker";
import Account from "@/components/Account";

export default function Home() {
  const [tab, setTab] = useState<Tab>("menu");
  const [lastTrackingId, setLastTrackingId] = useState<string | null>(null);

  const handleOrderPlaced = (trackingId: string, goTo: Tab) => {
    setLastTrackingId(trackingId);
    setTab(goTo);
  };

  return (
    <main>
      <Header active={tab} onChange={setTab} />
      <div className="max-w-5xl mx-auto px-6 py-8">
        {tab === "menu" && <MenuGrid />}
        {tab === "recommend" && <RecommendQuiz />}
        {tab === "cart" && <CartPanel onOrderPlaced={handleOrderPlaced} />}
        {tab === "track" && <OrderTracker initialTrackingId={lastTrackingId} onNavigate={setTab} />}
        {tab === "account" && <Account onLoggedIn={setTab} />}
      </div>
      <footer className="max-w-5xl mx-auto px-6 py-8 text-xs text-clay/70 border-t border-clay/10 mt-8 flex items-center justify-between">
        <span>Tandoor &amp; Table — order ahead, skip the line.</span>
        <a href="/admin/login" className="hover:text-clay underline-offset-2 hover:underline">
          Staff login
        </a>
      </footer>
    </main>
  );
}
