import { Chevron } from "./icons";

const LOOK = {
  field: "border-org/50 bg-card pl-3.5 pr-9 text-ink hover:border-org",
  normal: "border-org/50 bg-card pl-3.5 pr-9 text-ink hover:border-org sm:text-sm",
  active: "border-ink bg-ink pl-3.5 pr-9 text-bg sm:text-sm",
  quiet: "field-sizing-content border-transparent bg-transparent pl-2 pr-7 text-ink hover:border-line sm:text-sm",
};

/** A native select with our own arrow, so the text and arrow line up the same way in every browser. */
export function Select({ look = "normal", className = "", ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { look?: keyof typeof LOOK }) {
  return (
    <span className={`relative flex ${look === "active" ? "text-bg" : "text-mut"} ${className}`}>
      <select className={`h-11 w-full appearance-none truncate rounded-sm border text-base transition-colors [&_optgroup]:bg-card [&_option]:bg-card [&_option]:text-ink ${LOOK[look]}`} {...props} />
      <Chevron className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2" />
    </span>
  );
}
