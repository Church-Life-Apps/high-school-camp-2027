"use client";

import { useEffect, useRef } from "react";
import FeatureBox from "../components/FeatureBox";
import ScrollBar from "../components/ScrollBar";
import { ImagePlaceholderIcon } from "../components/glyphs";
import type { PastYear } from "./years";

// Photos haven't been collected yet (README Q-24), so all 14 tiles are placeholders.
const TILE_COUNT = 14;
const TILE_STEP = 236 + 32;

// Memories Div (layout.md §4): FeatureBox with a 2 × 7 photo grid that bleeds
// past both sides of the box and starts centered.
export default function Memories({ year }: { year: PastYear }) {
  const { colors } = year;
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  return (
    <section
      aria-label="Lil' memories"
      className="overflow-hidden px-content py-[clamp(5rem,10.65vw,11.5rem)]"
      style={{ backgroundColor: colors.section }}
    >
      <FeatureBox
        title="Lil’ Memories"
        description="Memories last for eternity, but that doesn’t mean we won’t compile them anyway! Reminisce with us!"
        boxColor={colors.box}
        starColor={colors.star}
        textColor={colors.text}
        footer={
          <ScrollBar
            target={scroller}
            step={TILE_STEP}
            barColor={colors.scrollBar}
            text="Got memories? Share them with us, and they’ll eventually show up here!"
            textColor={colors.scrollBarText}
          />
        }
      >
        <div ref={scroller} className="relative left-1/2 w-screen -translate-x-1/2 snap-x overflow-x-auto scrollbar-none">
          <ul className="mx-auto grid w-max grid-flow-col grid-rows-2 gap-8">
            {Array.from({ length: TILE_COUNT }, (_, i) => (
              <li
                key={i}
                className="grid size-[clamp(140px,13.66vw,236px)] snap-center place-items-center rounded-lg bg-canvas"
              >
                <ImagePlaceholderIcon color="#d8d8d8" />
              </li>
            ))}
          </ul>
        </div>
      </FeatureBox>
    </section>
  );
}
