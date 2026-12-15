"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/lib/button-styles";

// Ported from the prototype's contact(): an Instagram DM deep link plus a
// copy-to-clipboard fallback that works even without a handle configured.
export function AskButton({
  team,
  season,
  size,
  instagram,
}: {
  team: string;
  season: string;
  size: string;
  instagram?: string;
}) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);
  const message = t("hi", { x: `${team} ${season} (${t("size")} ${size})` });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard can be unavailable (permissions, non-secure context) — fail silently
    }
  };

  return (
    <div className="mt-4">
      <p className="text-sm text-mut">{t("ask")}</p>
      <p className="my-2 rounded-md border border-dashed border-line bg-card p-2.5 text-sm text-ink">{message}</p>
      <div className="flex flex-wrap items-center gap-2">
        {instagram && (
          <a href={`https://ig.me/m/${instagram}`} target="_blank" rel="noopener" className={buttonClasses("secondary")}>
            Instagram
          </a>
        )}
        <button onClick={copy} className={buttonClasses("secondary")}>
          {t("copy")}
        </button>
        {copied && <span className="text-sm text-mut">{t("copied")}</span>}
      </div>
    </div>
  );
}
