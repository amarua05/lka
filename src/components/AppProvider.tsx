"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import type { Currency } from "@prisma/client";
import { type Fx, formatMoney, toLocal } from "@/lib/money";

const CART_KEY = "lka_cart";
const CURRENCY_KEY = "lka_currency";

type AppState = {
  /** False until the saved cart has been read, so pages don't flash "your cart is empty". */
  ready: boolean;
  cart: string[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fx: Fx;
  /** Shipping price in euro cents, by zone code. */
  shipping: Record<string, number>;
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

export function AppProvider({ children, fx, shipping }: { children: React.ReactNode; fx: Fx; shipping: Record<string, number> }) {
  const [cart, setCart] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(readCart());
    setCurrency(readCurrency());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(readCart());
      if (e.key === CURRENCY_KEY) setCurrency(readCurrency());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) window.localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency, ready]);

  const addToCart = (id: string) => setCart((c) => (c.includes(id) ? c : [...c, id]));
  const removeFromCart = (id: string) => setCart((c) => c.filter((x) => x !== id));
  const clearCart = () => setCart([]);

  return <AppContext.Provider value={{ ready, cart, addToCart, removeFromCart, clearCart, currency, setCurrency, fx, shipping }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

/** Writes euro cents in the currency the visitor picked. */
export function useMoney() {
  const locale = useLocale();
  const { currency, fx } = useApp();
  return (cents: number) => formatMoney(toLocal(cents, currency, fx), currency, locale);
}
