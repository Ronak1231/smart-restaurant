"use client";

import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import { CartLine, Food } from "./types";

interface CartContextValue {
  lines: CartLine[];
  addItem: (food: Food) => void;
  removeItem: (foodId: number) => void;
  setQty: (foodId: number, qty: number) => void;
  setInstructions: (foodId: number, text: string) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const addItem = (food: Food) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.food.id === food.id);
      if (existing) {
        return prev.map((l) =>
          l.food.id === food.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { food, qty: 1, special_instructions: "" }];
    });
  };

  const removeItem = (foodId: number) => {
    setLines((prev) => prev.filter((l) => l.food.id !== foodId));
  };

  const setQty = (foodId: number, qty: number) => {
    if (qty <= 0) return removeItem(foodId);
    setLines((prev) =>
      prev.map((l) => (l.food.id === foodId ? { ...l, qty } : l))
    );
  };

  const setInstructions = (foodId: number, text: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.food.id === foodId ? { ...l, special_instructions: text } : l
      )
    );
  };

  const clear = () => setLines([]);

  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.food.price * l.qty, 0),
    [lines]
  );
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);

  return (
    <CartContext.Provider
      value={{ lines, addItem, removeItem, setQty, setInstructions, clear, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
