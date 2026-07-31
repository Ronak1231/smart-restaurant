import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { CustomerAuthProvider } from "@/lib/customer-auth-context";

export const metadata: Metadata = {
  title: "Tandoor & Table | Pure Vegetarian Restaurant (Demo)",
  description:
    "Demo restaurant site: 100% pure vegetarian dining across 5 branches. Browse the menu, order online, book a banquet hall, and get AI-picked recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen bg-paper text-ink">
        <CustomerAuthProvider>
          <CartProvider>{children}</CartProvider>
        </CustomerAuthProvider>
      </body>
    </html>
  );
}
