"use client";

import { useMoney } from "./AppProvider";

export function Price({ cents, className }: { cents: number; className?: string }) {
  return <span className={className}>{useMoney()(cents)}</span>;
}
