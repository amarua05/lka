"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Currency } from "@prisma/client";
import type { Fx } from "@/lib/money";

const CART_KEY = "lka_cart";
const CURRENCY_KEY = "lka_currency";

type AppState = {
  cart: string[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fx: Fx;
};

const AppContext = createContext<AppState | null>(null);

function readCart(): string[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function readCurrency(): Currency {
  const raw = window.localStorage.getItem(CURRENCY_KEY);
  return raw === "MKD" || raw === "ALL" ? raw : "EUR";
}

export function AppProvider({ children, fx }: { children: React.ReactNode; fx: Fx }) {
  const [cart, setCart] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(readCart());
    setCurrency(readCurrency());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(readCart());
      if (e.key === CURRENCY_KEY) setCurrency(readCurrency());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency, hydrated]);

  const addToCart = (id: string) => setCart((c) => (c.includes(id) ? c : [...c, id]));
  const removeFromCart = (id: string) => setCart((c) => c.filter((x) => x !== id));
  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, currency, setCurrency, fx }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
