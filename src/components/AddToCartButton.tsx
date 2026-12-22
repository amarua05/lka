"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";
import { useApp } from "./AppProvider";

export function AddToCartButton({ jerseyId }: { jerseyId: string }) {
  const t = useTranslations();
  const { cart, addToCart } = useApp();
  const link = useRef<HTMLAnchorElement>(null);

  // The button turns into a link, so keyboard and screen reader users are moved along to it.
  const add = () => {
    flushSync(() => addToCart(jerseyId));
    link.current?.focus();
  };

  return cart.includes(jerseyId) ? (
    <Link ref={link} href="/cart" className={buttonClasses("primary")}>
      {t("viewCart")}
    </Link>
  ) : (
    <button onClick={add} className={buttonClasses("primary")}>
      {t("add")}
    </button>
  );
}
