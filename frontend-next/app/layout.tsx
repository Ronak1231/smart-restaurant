import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { CustomerAuthProvider } from "@/lib/customer-auth-context";
import SmoothScroll from "@/components/fx/SmoothScroll";
import Preloader from "@/components/fx/Preloader";
import CustomCursor from "@/components/fx/CustomCursor";
import ScrollProgress from "@/components/fx/ScrollProgress";

export const metadata: Metadata = {
  title: "Tandoor & Table | Fine Pure Vegetarian Dining (Demo)",
  description:
    "Demo restaurant site: luxury pure-vegetarian dining across 5 branches. Browse the menu, order online, book a banquet hall, and get AI-picked recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body min-h-screen bg-paper text-ink">
        <Preloader />
        <ScrollProgress />
        <CustomCursor />
        <SmoothScroll>
          <CustomerAuthProvider>
            <CartProvider>{children}</CartProvider>
          </CustomerAuthProvider>
        </SmoothScroll>
        <div className="grain" aria-hidden />
        <Script
          src="https://web-chat-bot-pearl.vercel.app/widget.js"
          data-key="tk_HLA3B7nE4NmrrJbEGyncGiV_Hk-qEpCK"
          data-api="https://web-chatbot-ipyv.onrender.com"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
