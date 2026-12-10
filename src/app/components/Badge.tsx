import { FIGURE_PATH, starPoints } from "./glyphs";

// Badge gradient (README §4.2). The angle wasn't captured, so it's matched to the screenshot.
const GRADIENT =
  "conic-gradient(from 200deg, #1e0051 0%, #fff9e3 25%, #27d7ff 30%, #5100e0 50%, #ff85ef 70%, #ffc2f7 100%)";

// Circle path starting at the left, drawn clockwise, so text on it reads outward.
const circle = (r: number) => `M ${100 - r},100 a ${r},${r} 0 1,1 ${2 * r},0 a ${r},${r} 0 1,1 ${-2 * r},0`;

function RingText({ id, r, size, text }: { id: string; r: number; size: number; text: string }) {
  return (
    <>
      <defs>
        <path id={id} d={circle(r)} />
      </defs>
      <text className="font-display" fontSize={size} fill="#1e0051">
        <textPath href={`#${id}`} textLength={2 * Math.PI * r - 1} lengthAdjust="spacingAndGlyphs">
          {text}
        </textPath>
      </text>
    </>
  );
}

type BadgeProps = { variant: "hero" | "details"; className?: string };

/**
 * Circular badges (assets.md → Composite decorative graphics), rebuilt in SVG
 * because the Figma vectors weren't exported. The text ring spins slowly
 * (README Q-5 left motion unspecified).
 */
export default function Badge({ variant, className = "" }: BadgeProps) {
  const hero = variant === "hero";

  return (
    <div aria-hidden className={`relative aspect-square ${hero ? "-rotate-15" : "rotate-15"} ${className}`}>
      <div className="absolute inset-0 rounded-full" style={{ background: GRADIENT }} />

      {/* Center: burst (the "✺" glyph) + logo (hero) or figures (details) */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <polygon
          points={starPoints(hero ? 28 : 12, hero ? 66 : 60, hero ? 14 : 30, 100)}
          fill="#3f00ae"
          style={{ mixBlendMode: "difference" }}
        />
        {hero ? (
          <text
            x="100"
            y="112"
            textAnchor="middle"
            className="font-display"
            fontSize="24"
            fontStyle="italic"
            fill="#ffffff"
            letterSpacing="-1.5"
          >
            HSC
          </text>
        ) : (
          <g fill="#ffffff">
            {[-1, 0, 1].map((i) => (
              <path key={i} d={FIGURE_PATH} transform={`translate(${94 + i * 20} ${i === 0 ? 74 : 82}) scale(${i === 0 ? 2.4 : 2})`} />
            ))}
          </g>
        )}
      </svg>

      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full motion-safe:animate-spin-slow">
        {hero ? (
          <>
            <RingText id="badge-hero-outer" r={79} size={24} text="HSC HSC HSC HSC HSC HSC HSC " />
            <RingText id="badge-hero-inner" r={62} size={8.5} text="THE BEST CAMP IN THE ENTIRE WORLD PROBABLY ——— " />
          </>
        ) : (
          <RingText id="badge-details" r={76} size={26} text="WOW! LOCATION TBA! WOW! " />
        )}
      </svg>
    </div>
  );
}
