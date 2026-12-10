import type { ReactNode } from "react";
import Badge from "../components/Badge";
import FitText from "../components/FitText";
import { ImagePlaceholderIcon } from "../components/glyphs";

type BoxProps = {
  word: string;
  /** Word vector size and offset from assets.md / components.md */
  wordHeight: number;
  wordTop: string;
  className: string;
  wordClassName: string;
  children: ReactNode;
};

// When Box / Where Box (components.md): one component with color and content props.
// Hover swaps both colors. They aren't links yet (README Q-16).
function WhenWhereBox({ word, wordHeight, wordTop, className, wordClassName, children }: BoxProps) {
  return (
    <div className={`group relative flex min-h-[200px] flex-1 items-center justify-center overflow-hidden transition-colors ${className}`}>
      <div className={`absolute inset-x-0 transition-colors ${wordClassName}`} style={{ top: wordTop }}>
        <FitText text={word} width={854} height={wordHeight} />
      </div>
      <p className="relative px-6 text-center font-display-extra text-[clamp(1.25rem,2.08vw,2.25rem)] leading-tight text-white uppercase">
        {children}
      </p>
    </div>
  );
}

const Ordinal = ({ children }: { children: ReactNode }) => <span className="text-[0.667em]">{children}</span>;

// Details Div (layout.md §6): picture | When over Where.
export default function Details() {
  return (
    <section aria-label="When and where" className="relative grid md:h-[clamp(26rem,30.09vw,32.5rem)] md:grid-cols-2">
      {/* The aerial photo (home-details-picture.jpg) isn't in the repo yet. */}
      <div className="grid min-h-[260px] place-items-center bg-[#f5f5f5]">
        <ImagePlaceholderIcon color="#d8d8d8" />
      </div>

      <div className="flex flex-col">
        <WhenWhereBox
          word="WHEN"
          wordHeight={181}
          wordTop="14%"
          className="bg-orange hover:bg-sky"
          wordClassName="text-[#ee3800] group-hover:text-[#ff00dd]"
        >
          June 30<Ordinal>th</Ordinal> – July 4<Ordinal>th</Ordinal> 2027
        </WhenWhereBox>
        <WhenWhereBox
          word="WHERE"
          wordHeight={147}
          wordTop="21%"
          className="bg-violet hover:bg-lime"
          wordClassName="text-[#5400e9] group-hover:text-sky"
        >
          To be announced
        </WhenWhereBox>
      </div>

      {/* Bleeds off the page's left edge */}
      <div className="absolute top-1.5 -left-[2.72vw] w-[clamp(110px,11.86vw,205px)]">
        <Badge variant="details" />
      </div>
    </section>
  );
}
