export type ButtonVariant = "primary" | "secondary" | "pill" | "ghost";

/**
 * One source of truth for every clickable control's sizing/centering/states, so
 * buttons and button-like links (next-intl's Link isn't a <button>) stay visually
 * consistent across the whole site instead of drifting file by file.
 */
export function buttonClasses(variant: ButtonVariant, opts: { active?: boolean; className?: string } = {}): string {
  const base = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-center no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const variants: Record<ButtonVariant, string> = {
    primary: "min-h-11 rounded-md bg-acc px-5 text-sm font-medium uppercase tracking-[0.1em] text-on hover:opacity-90",
    secondary: `min-h-11 rounded-md border px-4 text-sm font-medium ${
      opts.active ? "border-ink bg-ink text-bg" : "border-line bg-card text-ink hover:border-ink"
    }`,
    pill: `min-h-10 rounded-full border px-3.5 text-sm ${
      opts.active ? "border-ink bg-ink text-bg" : "border-line bg-card text-ink hover:border-ink"
    }`,
    ghost: "min-h-11 px-0 text-sm text-mut underline underline-offset-2 hover:text-ink",
  };

  return [base, variants[variant], opts.className].filter(Boolean).join(" ");
}
