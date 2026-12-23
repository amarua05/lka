"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/lib/button-styles";

/** Opens an Instagram chat. Instagram can't pre-fill messages, so the text is copied for pasting. */
export function AskButton({ message, instagram, label, main }: { message: string; instagram: string; label: string; main?: boolean }) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);
  return (
    <>
      <a
        href={`https://ig.me/m/${instagram}`}
        target="_blank"
        rel="noopener"
        onClick={() => navigator.clipboard?.writeText(message).then(() => setCopied(true), () => {})}
        className={buttonClasses(main ? "primary" : "secondary")}
      >
        {label}
      </a>
      <p role="status" className="text-sm text-mut empty:hidden">
        {copied && t("copied")}
      </p>
    </>
  );
}
