import type { ReactNode } from "react";
import { StarFigureIcon } from "./glyphs";

type FeatureBoxProps = {
  title: string;
  description: string;
  /** Box background */
  boxColor: string;
  /** Header star icon color */
  starColor: string;
  /** Paragraph color */
  textColor: string;
  /** Carousel (may bleed past the box) */
  children: ReactNode;
  /** Scroll Button Bar */
  footer: ReactNode;
};

// Shared shell for Homepage "Testimonies" and Past Years "Lil' Memories" (components.md → Reuse map).
// The box itself doesn't clip, so the carousel can run to the page edges; the
// section around it clips instead.
export default function FeatureBox({ title, description, boxColor, starColor, textColor, children, footer }: FeatureBoxProps) {
  return (
    <div className="relative mx-auto flex max-w-[1280px] flex-col gap-9 rounded-lg" style={{ backgroundColor: boxColor }}>
      <header className="flex flex-col gap-6 px-6 pt-9 md:flex-row md:items-center md:gap-14 md:pr-[clamp(1.5rem,7.18vw,7.75rem)] md:pb-9 md:pl-16">
        <h2 className="shrink-0 font-display text-[clamp(1.75rem,2.08vw,2.25rem)] text-white uppercase mix-blend-difference">
          {title}
        </h2>
        <div className="flex flex-1 items-center gap-4">
          <StarFigureIcon starColor={starColor} />
          <p className="font-sans leading-normal" style={{ color: textColor }}>
            {description}
          </p>
        </div>
      </header>
      {children}
      {footer}
    </div>
  );
}
