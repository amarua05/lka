"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { formatMoney } from "@/lib/money";
import { buttonClasses } from "@/lib/button-styles";

export type AdminOrder = {
  id: string;
  number: number;
  status: OrderStatus;
  currency: "EUR" | "MKD" | "ALL";
  displayTotal: string;
  totalCents: number;
  name: string;
  phone: string;
  email: string;
  address1: string;
  address2: string | null;
  city: string;
  postalCode: string;
  region: string | null;
  countryName: string;
  trackingNumber: string | null;
  items: { id: string; title: string }[];
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_VERIFICATION: "text-mut",
  CONFIRMED: "text-acc",
  SHIPPED: "text-[#B76E00]",
  DELIVERED: "text-ok",
  CANCELLED: "text-bad",
  REFUSED: "text-bad",
  EXPIRED: "text-bad",
};

export function OrderCard({ order }: { order: AdminOrder }) {
  const router = useRouter();
  const [tracking, setTracking] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function setStatus(to: OrderStatus, trackingNumber?: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, tracking: trackingNumber }),
      });
      if (res.ok) router.refresh();
      else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="mb-3 rounded-sm border border-line bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <b>#{order.number}</b>
        <span className={`mr-auto rounded-full border border-current px-2.5 py-0.5 text-xs ${STATUS_COLOR[order.status]}`}>
          {order.status.replace(/_/g, " ").toLowerCase()}
        </span>
        <span className="text-ink">
          {formatMoney(order.totalCents / 100, "EUR", "en")}
          {order.currency !== "EUR" && ` (${formatMoney(Number(order.displayTotal), order.currency, "en")})`}
        </span>
      </div>
      <p className="mt-2 text-sm text-mut">
        {order.name}, {order.phone}
        <br />
        {order.address1}
        {order.address2 ? `, ${order.address2}` : ""}, {order.postalCode} {order.city}
        {order.region ? `, ${order.region}` : ""}, {order.countryName}
        <br />
        <small>{order.email}</small>
      </p>
      <ul className="mt-2 list-inside list-disc text-sm text-ink">
        {order.items.map((i) => (
          <li key={i.id}>{i.title}</li>
        ))}
      </ul>
      {order.trackingNumber && (
        <p className="mt-2 text-sm text-ink">
          Tracking number: <b>{order.trackingNumber}</b>
        </p>
      )}
      {error && <p className="mt-2 text-sm text-bad">{error}</p>}

      {order.status === "CONFIRMED" && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder="Tracking number"
            aria-label="Tracking number"
            className="min-h-11 flex-1 rounded-sm border border-line bg-bg px-3.5 text-sm text-ink"
          />
          <button
            disabled={busy}
            onClick={() => {
              if (!tracking.trim()) return setError("Enter a tracking number first.");
              setStatus("SHIPPED", tracking.trim());
            }}
            className={buttonClasses("primary")}
          >
            Mark shipped
          </button>
          <button disabled={busy} onClick={() => setStatus("CANCELLED")} className={buttonClasses("ghost")}>
            Cancel
          </button>
        </div>
      )}
      {order.status === "SHIPPED" && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button disabled={busy} onClick={() => setStatus("DELIVERED")} className={buttonClasses("primary")}>
            Delivered and paid
          </button>
          <button disabled={busy} onClick={() => setStatus("REFUSED")} className={buttonClasses("ghost")}>
            Refused or returned
          </button>
        </div>
      )}
      {order.status === "PENDING_VERIFICATION" && (
        <div className="mt-3">
          <button disabled={busy} onClick={() => setStatus("CANCELLED")} className={buttonClasses("ghost")}>
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
