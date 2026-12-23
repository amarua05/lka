import type { CatalogJersey } from "@/lib/catalog";
import { JerseyCard } from "./JerseyCard";

export function ShirtGrid({ jerseys, eager = 4 }: { jerseys: CatalogJersey[]; eager?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
      {jerseys.map((j, i) => (
        <JerseyCard key={j.id} jersey={j} eager={i < eager} />
      ))}
    </ul>
  );
}
