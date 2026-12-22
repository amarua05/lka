import { Fragment } from "react";

type Letter = {
  /** Left, top, right and bottom edge inside the 115.4 x 100 mark. */
  box: [number, number, number, number];
  path: string;
  /** What follows this capital in the full name, and how wide that is when open. */
  rest: string;
  open: string;
};

// The client's mark, redrawn from public/logo.png as separate letters so they can slide apart.
// The K's tail doubles as the A's crossbar while they overlap.
const LETTERS: Letter[] = [
  {
    box: [0.6, 0.1, 53.3, 69],
    path: "M1.6 .1H31.2L30.900 2.400Q22.600 3 22.600 11V57.500Q22.600 65.200 28 65.200H36Q47.500 65.200 53.300 54L51.700 69H.6L1.200 67Q8.900 65.600 8.900 56.500V12Q8.900 3.200 2 2.500Z",
    rest: "ost ",
    open: "1.8em",
  },
  {
    box: [19.5, 18.8, 92, 85.3],
    path: "M24.300 18.800H50.300L49.800 21.300Q43.700 21.600 43.700 27V46L45 45.800L63.300 25.600Q64.500 22.600 58.100 21.200L57.800 19H79.300L78.900 20.700Q73 21.800 70.100 24.600L59 36.600Q56.500 39.400 56.200 41.500L67.400 58.900C72 66 76.500 74.500 92 78.600V80H75Q65.500 80 61.700 73.500L46.100 49.600Q43.600 51 43.600 55V72Q43.600 82 51 82.700L52.100 85.300H19.500V83.400Q30 82.600 30 75V26Q30 22 24.300 21Z",
    rest: "its ",
    open: "1.5em",
  },
  {
    box: [45.7, 32.8, 115.2, 99.5],
    path: "M45.700 99.500L45.800 97.900Q51 96.500 53 92.700L61.600 74.900L80.200 32.800H81.500L105.700 90.200Q108.500 97 115.200 98.100L114.800 99.500H84.100L84 97.500Q92.800 96.700 91.600 93L87 80L64.400 78L60.500 86.700Q55.800 96.400 65.400 97.500L66.100 99.500ZM75.800 53.700L85.700 76.800L66.200 74Z",
    rest: "rchive",
    open: "3.1em",
  },
];

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 115.4 100" className={className} fill="currentColor" fillRule="evenodd" aria-hidden="true">
      {LETTERS.map(({ path }) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

// In rem per unit of the mark: closed it is 2.75rem high, open its capitals match the text beside them.
const CLOSED = 0.0275;
const OPEN = 0.01875;
const BASELINE = 2.1;

/**
 * The header logo: the stepped, overlapping mark, which spreads into the full name on hover.
 * The letters sit in the open name, and --x and --y move each one back to its place in the mark.
 * The motion is .logo in globals.css.
 */
export function Logo() {
  let left = 0;
  return LETTERS.map(({ box: [x0, y0, x1, y1], path, rest, open }) => {
    const [width, height] = [(x1 - x0) * OPEN, (y1 - y0) * OPEN];
    const place = { width: `${width}rem`, height: `${height}rem`, "--x": `${x0 * CLOSED - left}rem`, "--y": `${y1 * CLOSED - BASELINE}rem`, "--s": CLOSED / OPEN };
    left += width;
    return (
      <Fragment key={rest}>
        <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} style={place as React.CSSProperties} fill="currentColor" fillRule="evenodd" aria-hidden="true">
          <path d={path} />
        </svg>
        <span style={{ "--w": open } as React.CSSProperties} aria-hidden="true">
          {rest}
        </span>
      </Fragment>
    );
  });
}
