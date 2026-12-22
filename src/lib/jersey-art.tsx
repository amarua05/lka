/** Black or white, whichever reads better on the given shirt colour. */
function contrastColor(hex: string): string {
  const n = parseInt(hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex, 16);
  return (n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255) > 1250 ? "#111" : "#fff";
}

const SHIRT =
  "M92 22C104 31 136 31 148 22L176 32C188 37 197 45 203 56L228 100C229 103 228 106 225 108L197 123C194 124 192 123 190 120L180 102C179 150 181 200 183 238C183 242 181 244 177 245C140 250 100 250 63 245C59 244 57 242 57 238C59 200 61 150 60 102L50 120C48 123 46 124 43 123L15 108C12 106 11 103 12 100L37 56C43 45 52 37 64 32Z";

/** Stands in until a shirt has photos: the back when we know the player, otherwise the front. */
export function JerseySvg({ colorHex, name, number, className }: { colorHex?: string | null; name?: string | null; number?: string | null; className?: string }) {
  const color = colorHex || "888888";
  const trim = contrastColor(color);
  const back = !!(name || number);
  return (
    <svg viewBox="0 0 240 266" className={className} aria-hidden="true">
      <path d={SHIRT} fill={`#${color}`} stroke="currentColor" strokeOpacity={0.35} />
      <path d="M60 102C61 150 59 200 57 238C57 242 59 244 63 245L78 246.6C74 200 76 150 72 109Z" fillOpacity={0.1} />
      <path d="M180 102C179 150 181 200 183 238C183 242 181 244 177 245L162 246.6C166 200 164 150 168 109Z" fillOpacity={0.17} />
      <path d="M64 32C57 54 57 80 60 102C74 113 88 117 102 117M176 32C183 54 183 80 180 102C166 113 152 117 138 117" fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={1.5} />
      {!back && <path d="M92 22C104 31 136 31 148 22C140 44 100 44 92 22Z" fillOpacity={0.3} />}
      <g fill="none" stroke={trim}>
        <path d={back ? "M92 22C104 31 136 31 148 22" : "M92 22C100 44 140 44 148 22"} strokeWidth={6} />
        <path d="M15.5 94 53 114.5M224.5 94 187 114.5" strokeWidth={5} />
      </g>
      {back ? (
        <g fill={trim} textAnchor="middle" fontFamily="var(--font-sans)">
          <text x={120} y={78} fontSize={Math.max(6, Math.min(17, 130 / (name?.length || 1) - 2))} fontWeight={600} letterSpacing={1.5}>
            {name}
          </text>
          <text x={120} y={172} fontSize={96} fontWeight={700}>
            {number}
          </text>
        </g>
      ) : (
        <path d="M141 74h14v9c0 5.500-3.500 8.500-7 10.500-3.500-2-7-5-7-10.500z" fill={trim} fillOpacity={0.85} />
      )}
    </svg>
  );
}
