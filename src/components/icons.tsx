const icon = (d: string) =>
  function Icon({ className = "size-5" }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const Bag = icon("M5.5 8h13l1 12h-15zM9 8V6.5a3 3 0 0 1 6 0V8");
export const Chevron = icon("m7 10 5 5 5-5");
export const Search = icon("m16 16 4 4M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z");
export const Close = icon("m6 6 12 12M18 6 6 18");
export const Left = icon("m14.5 5.5-6.5 6.5 6.5 6.5");
export const Right = icon("m9.5 5.5 6.5 6.5-6.5 6.5");
