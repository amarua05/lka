export type ButtonVariant = "primary" | "secondary" | "ghost";

const BASE = "inline-flex min-h-11 items-center justify-center gap-2 text-center font-medium transition active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const LOOK = {
  primary: "rounded-sm border border-acc bg-acc px-6 text-on hover:opacity-85",
  secondary: "rounded-sm border border-org/50 bg-card px-4 text-ink hover:border-ink",
  active: "rounded-sm border border-ink bg-ink px-4 text-bg",
  ghost: "text-mut underline decoration-org/50 underline-offset-4 hover:text-ink hover:decoration-ink",
};

/** One source for every button and button-like link, so size, centring and states can't drift apart. */
export function buttonClasses(variant: ButtonVariant, { active, className = "" }: { active?: boolean; className?: string } = {}): string {
  return `${BASE} ${LOOK[active ? "active" : variant]} ${className}`;
}
