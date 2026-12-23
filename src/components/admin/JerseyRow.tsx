"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";
import { buttonClasses } from "@/lib/button-styles";

export type AdminJersey = {
  id: string;
  teamName: string;
  season: string;
  size: string;
  kit: string;
  version: string;
  condition: string | null;
  matchUse: string | null;
  priceCents: number;
  playerName: string | null;
  playerNumber: string | null;
  status: "AVAILABLE" | "SOLD";
  hidden: boolean;
  imageCount: number;
  orderCount: number;
};

export function JerseyRow({ jersey }: { jersey: AdminJersey }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function patch(data: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/jerseys/${jersey.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/jerseys/${jersey.id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  return (
    <article id={jersey.id} className="mb-3 rounded-sm border border-line bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <b>
          {jersey.teamName} {jersey.season}
        </b>
        <span className={`mr-auto rounded-full border border-current px-2.5 py-0.5 text-xs ${jersey.status === "SOLD" ? "text-bad" : "text-acc"}`}>
          {jersey.status === "SOLD" ? "Sold" : "Available"}
          {jersey.hidden ? ", hidden" : ""}
        </span>
        <span className="text-ink">{formatMoney(jersey.priceCents / 100, "EUR", "en")}</span>
      </div>
      <p className="mt-1 text-sm text-mut">
        {jersey.size}, {jersey.kit.toLowerCase()}, {jersey.version === "REPLICA" ? "fan version" : "authentic"}, {jersey.condition?.toLowerCase().replaceAll("_", " ") ?? "no condition set"}
        {jersey.matchUse ? `, ${jersey.matchUse.toLowerCase().replace("_", "-")}` : ""}
        {jersey.playerName || jersey.playerNumber ? `, ${jersey.playerName ?? ""} ${jersey.playerNumber ?? ""}` : ""}, {jersey.imageCount} photo(s)
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link href={`/admin/jerseys/${jersey.id}`} className={buttonClasses("secondary")}>
          Edit
        </Link>
        <button disabled={busy} onClick={() => patch({ status: jersey.status === "SOLD" ? "AVAILABLE" : "SOLD" })} className={buttonClasses("secondary")}>
          {jersey.status === "SOLD" ? "Mark available" : "Mark sold"}
        </button>
        <button disabled={busy} onClick={() => patch({ hidden: !jersey.hidden })} className={buttonClasses("secondary")}>
          {jersey.hidden ? "Show on site" : "Hide from site"}
        </button>
        {jersey.orderCount === 0 ? (
          <button disabled={busy} onClick={onDelete} className={buttonClasses("ghost")}>
            {confirmDelete ? "Click again to delete" : "Delete"}
          </button>
        ) : (
          <span className="text-sm text-mut" title="This jersey is part of a real order and can't be deleted">
            Delete (has orders)
          </span>
        )}
      </div>
    </article>
  );
}
