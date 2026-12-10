"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { FOCUS } from "./ui";
import { SUBMIT_PHOTO_HREF } from "../site";

type ScrollBarProps = {
  /** The horizontally scrolling element the arrows move */
  target: RefObject<HTMLElement | null>;
  /** How far one arrow press scrolls, in px (one card + gap) */
  step: number;
  /** Bar background (Scroll Button Bar `Type`) */
  barColor: string;
  /** Optional message before the submit button (`Text=True`), drawn in difference blend */
  text?: string;
  /** Fill of the message before blending */
  textColor?: string;
};

const ARROW = `flex h-[61px] items-center px-[clamp(1.5rem,3.24vw,3.5rem)] font-inter text-2xl font-medium text-black transition-colors hover:bg-cyan-hover ${FOCUS}`;

// Scroll Button Bar + Scroll Buttons (components.md). Sits flush to the bottom of a FeatureBox.
export default function ScrollBar({ target, step, barColor, text, textColor = "#ffffff" }: ScrollBarProps) {
  const scroll = (dir: 1 | -1) => target.current?.scrollBy({ left: dir * step, behavior: "smooth" });

  return (
    <div className="isolate flex items-stretch justify-between overflow-hidden rounded-b-lg" style={{ backgroundColor: barColor }}>
      <div className="flex shrink-0">
        <button type="button" aria-label="Scroll back" onClick={() => scroll(-1)} className={`${ARROW} rounded-bl-lg bg-cyan`}>
          ←
        </button>
        <button type="button" aria-label="Scroll forward" onClick={() => scroll(1)} className={`${ARROW} bg-cyan-bright`}>
          →
        </button>
      </div>

      <div className="flex min-w-0 items-stretch gap-6">
        {text && (
          <p
            className="hidden self-center text-right font-sans text-sm leading-normal font-medium mix-blend-difference md:block"
            style={{ color: textColor }}
          >
            {text}
          </p>
        )}
        <Link
          href={SUBMIT_PHOTO_HREF}
          className={`flex shrink-0 items-center rounded-br-lg bg-pink px-6 font-mono text-xs font-semibold whitespace-nowrap text-black uppercase transition-colors hover:bg-forest hover:text-white ${FOCUS}`}
        >
          Submit your own!
        </Link>
      </div>
    </div>
  );
}
