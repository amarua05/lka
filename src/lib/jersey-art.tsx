// Ported from the prototype's generated-SVG fallback art (V()/VT()), used whenever a
// jersey has no real photos yet (every dev-seeded jersey, and any real one before the
// admin photo upload exists).

/** Picks black or white text for readability against a given fill color (prototype's `tx()`). */
export function contrastColor(hex: string): string {
  const h = hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex;
  const n = parseInt(h, 16);
  const luma = (n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255);
  return luma > 1250 ? "#111" : "#fff";
}

/** First letter of up to 3 words, uppercased (prototype's `ab()`) — e.g. "Real Madrid" -> "RM". */
export function teamAbbr(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

const FALLBACK_HEX = "888888";

/** A generated jersey silhouette colored by the team, optionally showing a name/number/corner badge. */
export function JerseySvg({
  colorHex,
  name = "",
  number = "",
  corner = "",
  className,
}: {
  colorHex?: string | null;
  name?: string;
  number?: string;
  corner?: string;
  className?: string;
}) {
  const col = colorHex || FALLBACK_HEX;
  const k = contrastColor(col);
  return (
    <svg viewBox="0 0 200 220" role="img" aria-label="Jersey" className={className}>
      <path
        d="M70 12 40 24 8 70l26 18 16-22v140h100V66l16 22 26-18-32-46-30-12q-30 30-60 0Z"
        fill={`#${col}`}
        stroke={k}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M70 12q30 34 60 0" fill="none" stroke={k} strokeWidth={5} />
      <g textAnchor="middle" fill={k} fontFamily="var(--font-display)" fontWeight={900}>
        {name && (
          <text x={100} y={72} fontSize={15} letterSpacing={1}>
            {name}
          </text>
        )}
        {number && (
          <text x={100} y={152} fontSize={78}>
            {number}
          </text>
        )}
        {corner && (
          <>
            <circle cx={128} cy={52} r={14} fill={k} />
            <text x={128} y={57} fontSize={13} fill={`#${col}`}>
              {corner}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

/** A generated "tag" graphic (authenticity/size/season), the third gallery slide (prototype's `VT()`). */
export function JerseyTagSvg({
  colorHex,
  version,
  size,
  season,
  className,
}: {
  colorHex?: string | null;
  version: "AUTHENTIC" | "REPLICA";
  size: string;
  season: string;
  className?: string;
}) {
  const col = colorHex || FALLBACK_HEX;
  const k = contrastColor(col);
  return (
    <svg viewBox="0 0 200 220" role="img" aria-label="Tag" className={className}>
      <rect width={200} height={220} fill={`#${col}`} />
      <rect x={50} y={40} width={100} height={140} rx={8} fill="#fff" stroke={k} />
      <g textAnchor="middle" fill="#111" fontFamily="var(--font-display)" fontWeight={800}>
        <text x={100} y={84} fontSize={22}>
          {version}
        </text>
        <text x={100} y={130} fontSize={46}>
          {size}
        </text>
        <text x={100} y={160} fontSize={20}>
          {season}
        </text>
      </g>
    </svg>
  );
}
