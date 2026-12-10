// Display text stretched to exactly fill its box, standing in for the
// unexported word vectors ("HIGH SCHOOL CAMP" wordmark, "WHEN", "WHERE").
// The SVG scales with its container's width.
export default function FitText({
  text,
  width,
  height,
  className = "",
}: {
  text: string;
  /** Vector size from assets.md, used as the viewBox */
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox={`0 0 ${width} ${height}`} className={`block h-auto w-full ${className}`}>
      <text
        x="0"
        y={height}
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        className="font-display"
        style={{ fontSize: height * 1.36 }}
      >
        {text}
      </text>
    </svg>
  );
}
