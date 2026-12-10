// Small vector glyphs reused from the previous design's public/images/hug.svg.

/** Blocky figure, 12 × 19 box at the origin. */
export const FIGURE_PATH =
  "M9 18.5128C9 18.7819 8.7761 19 8.5 19H6.5C6.2239 19 6 18.7819 6 18.5128V12.1795C6 11.9104 5.7761 11.6923 5.5 11.6923H3.5C3.2239 11.6923 3 11.9104 3 12.1795V18.5128C3 18.7819 2.7761 19 2.5 19H0.5C0.2239 19 0 18.7819 0 18.5128V4.38462C0 3.57743 0.6716 2.92308 1.5 2.92308H2.5C2.7761 2.92308 3 2.70496 3 2.4359V0.48718C3 0.21812 3.2239 0 3.5 0H5.5C5.7761 0 6 0.21812 6 0.48718V2.4359C6 2.70496 6.2239 2.92308 6.5 2.92308H11.5C11.7761 2.92308 12 3.1412 12 3.41026V5.35897C12 5.62804 11.7761 5.84615 11.5 5.84615H9.5C9.2239 5.84615 9 6.06427 9 6.33333V18.5128Z";

/** Points of a star with `points` tips, centered at (c, c). */
export function starPoints(points: number, outer: number, inner: number, c: number) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    return `${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

/**
 * Star + figure icon (assets.md 418:12213): 48 × 48 star in `starColor` with a
 * white figure in difference blend. Used in FeatureBox headers.
 */
export function StarFigureIcon({ starColor, className = "" }: { starColor: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={`size-12 shrink-0 ${className}`}>
      <polygon points={starPoints(10, 24, 20, 24)} fill={starColor} strokeLinejoin="round" stroke={starColor} strokeWidth="2" />
      <path d={FIGURE_PATH} transform="translate(17 13.5) scale(1.15)" fill="#ffffff" style={{ mixBlendMode: "difference" }} />
    </svg>
  );
}

/** Image placeholder icon (assets.md 344:7277), 36 × 36. */
export function ImagePlaceholderIcon({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 36 36" className="size-9" fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round">
      <rect x="4.5" y="4.5" width="27" height="27" rx="2" />
      <circle cx="13" cy="13" r="2.5" />
      <path d="M31.5 22.5 24 15 6 31.5" />
    </svg>
  );
}
