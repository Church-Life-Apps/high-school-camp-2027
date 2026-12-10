"use client";

import { useEffect, useRef } from "react";
import FeatureBox from "../components/FeatureBox";
import ScrollBar from "../components/ScrollBar";
import { FIGURE_PATH } from "../components/glyphs";
import { TESTIMONIES, type Testimony } from "./testimony-data";

const CARD_STEP = 464 + 20;

// Quote mark vector (assets.md 340:6081), redrawn: two slanted bars.
function QuoteMark() {
  return (
    <svg aria-hidden viewBox="0 0 64 38" className="h-[38px] w-16 shrink-0" fill="#ffd942">
      <path d="M14 0h14L14 38H0zM50 0h14L50 38H36z" />
    </svg>
  );
}

// Testimony Frame (components.md): 464 × 272. Real headshots are still to come,
// so a neutral avatar stands in.
function TestimonyCard({ quote, name, role, place }: Testimony) {
  return (
    <li className="flex h-[272px] w-[min(464px,85vw)] shrink-0 snap-center flex-col justify-between rounded-lg bg-white px-[clamp(1.5rem,3.24vw,3.5rem)] py-[clamp(2rem,2.78vw,3rem)]">
      <figure className="contents">
        <blockquote className="flex gap-6">
          <QuoteMark />
          <p className="line-clamp-4 font-sans leading-normal font-medium text-black italic">{quote}</p>
        </blockquote>
        <figcaption className="flex items-center gap-4">
          <svg aria-hidden viewBox="0 0 72 72" className="size-[72px] shrink-0 rounded-full">
            <rect width="72" height="72" fill="#eeeeee" />
            <path d={FIGURE_PATH} transform="translate(26 22) scale(1.6)" fill="#b0b0b0" />
          </svg>
          <span className="flex flex-col">
            <span className="font-sans leading-normal font-semibold text-violet">{name}</span>
            <span className="font-mono text-xs leading-normal text-black/80 uppercase">
              {role}
              <br />
              {place}
            </span>
          </span>
        </figcaption>
      </figure>
    </li>
  );
}

// Testimony Div (layout.md §7). The carousel runs to both page edges and starts centered.
export default function Testimonies() {
  const scroller = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  return (
    <section aria-label="Testimonies" className="overflow-hidden bg-yellow px-content py-[clamp(5rem,10.65vw,11.5rem)]">
      <FeatureBox
        title="Testimonies"
        description="Memories last for eternity, but that doesn’t mean we won’t compile them anyway! Reminisce with us!"
        boxColor="#1e0051"
        starColor="#e1ffae"
        textColor="#ffffff"
        footer={<ScrollBar target={scroller} step={CARD_STEP} barColor="#f3c300" />}
      >
        <ul
          ref={scroller}
          className="relative left-1/2 flex w-screen -translate-x-1/2 snap-x snap-mandatory gap-5 overflow-x-auto scrollbar-none"
        >
          {TESTIMONIES.map((t, i) => (
            <TestimonyCard key={i} {...t} />
          ))}
        </ul>
      </FeatureBox>
    </section>
  );
}
