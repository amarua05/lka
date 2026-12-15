"use client";

import { useTranslations } from "next-intl";
import { buttonClasses } from "@/lib/button-styles";
import { useApp } from "./AppProvider";

export function AddToCartButton({ jerseyId, available }: { jerseyId: string; available: boolean }) {
  const t = useTranslations();
  const { cart, addToCart } = useApp();
  const inCart = cart.includes(jerseyId);

  if (!available) {
    return (
      <button disabled className={buttonClasses("secondary")}>
        {t("sold")}
      </button>
    );
  }

  return (
    <button onClick={() => addToCart(jerseyId)} disabled={inCart} className={buttonClasses("primary")}>
      {inCart ? t("cart") : t("add")}
    </button>
  );
}
