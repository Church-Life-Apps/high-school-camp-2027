import type { ReactNode } from "react";

type MarqueeProps = {
  children: ReactNode;
  /** Tailwind animation class, e.g. "motion-safe:animate-marquee" */
  animation?: string;
  className?: string;
};

// Renders its content twice and slides by 50% for a seamless loop. The second
// copy is hidden from screen readers. Movement stops for visitors who prefer
// reduced motion.
export default function Marquee({ children, animation = "motion-safe:animate-marquee", className = "" }: MarqueeProps) {
  return (
    <div className={`flex w-max ${animation} ${className}`}>
      <div className="flex shrink-0">{children}</div>
      <div aria-hidden className="flex shrink-0">
        {children}
      </div>
    </div>
  );
}
