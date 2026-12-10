import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import MainNav from "../components/MainNav";
import Stacker from "./Stacker";
import { MusicProvider } from "./MusicContext";

import leaf24 from "../../../public/fun-things/accents/hsc24-leaf.png";
import arch24 from "../../../public/past-music/hsc24/sleeve.png";
import crown25 from "../../../public/fun-things/accents/hsc25-crown.jpg";
import lamb25 from "../../../public/fun-things/accents/hsc25-lamb.jpg";
import collage26 from "../../../public/fun-things/accents/hsc26-collage.png";

export const metadata: Metadata = {
  title: "Serving Ones Stacker · Fun Things · HSC/27",
  description: "Play Serving Ones Stacker, the High School Camp block-stacking game, and get on the leaderboard.",
};

type Accent = {
  src: StaticImageData;
  className: string;
  rotate: number;
  duration: number;
  delay: number;
  /** Past-year paintings are shown as tilted cards; transparent art floats free. */
  card?: boolean;
};

// Art from HSC/24, /25 and /26 drifting behind the game. Hidden on small screens
// where it would sit under the board.
const ACCENTS: Accent[] = [
  { src: leaf24, className: "top-[6%] -left-[4%] w-[clamp(140px,16vw,280px)]", rotate: -18, duration: 17, delay: 0 },
  { src: crown25, className: "top-[34%] left-[3%] w-[clamp(110px,10vw,170px)]", rotate: -8, duration: 19, delay: -6, card: true },
  { src: arch24, className: "bottom-[6%] left-[6%] w-[clamp(120px,12vw,210px)]", rotate: 10, duration: 21, delay: -3 },
  { src: collage26, className: "top-[4%] -right-[3%] w-[clamp(160px,18vw,320px)]", rotate: 8, duration: 18, delay: -9 },
  { src: lamb25, className: "bottom-[14%] right-[4%] w-[clamp(120px,11vw,190px)]", rotate: 7, duration: 20, delay: -12, card: true },
];

export default function FunThingsPage() {
  return (
    <>
      <MainNav type="full" current="fun-things" />
      <div className="relative overflow-hidden bg-info-gradient text-white">
        {/* Floating accents */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          {ACCENTS.map((a, i) => (
            <div
              key={i}
              className={`absolute opacity-80 motion-safe:animate-float ${a.className}`}
              style={
                {
                  "--float-rot": `${a.rotate}deg`,
                  transform: `rotate(${a.rotate}deg)`,
                  animationDuration: `${a.duration}s`,
                  animationDelay: `${a.delay}s`,
                } as CSSProperties
              }
            >
              <Image
                src={a.src}
                alt=""
                sizes="320px"
                className={a.card ? "h-auto w-full rounded-lg border-4 border-white shadow-2xl" : "h-auto w-full drop-shadow-2xl"}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <header className="relative px-page pt-[clamp(3rem,5vw,5rem)] pb-[clamp(2rem,3vw,3rem)] text-center">
          <p className="font-mono text-xs font-medium tracking-[0.16em] sm:text-sm">FUN THINGS</p>
          <h1 className="mx-auto mt-4 max-w-[1100px] font-display text-[clamp(2rem,6vw,5.5rem)] leading-[0.95]">
            <span className="block text-[0.45em] tracking-[0.08em] text-hsc-cyan">HS CAMP</span>
            SERVING ONES <span className="text-hsc-pink">STACKER</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl font-sans text-base font-medium text-white/90 sm:text-lg">
            See how you stack against HS camp serving ones in a game of Tetris
          </p>
        </header>

        {/* Game */}
        <section aria-label="Serving Ones Stacker game" className="relative px-page pb-[clamp(4rem,7vw,7rem)]">
          <div className="mx-auto max-w-[1100px]">
            <MusicProvider>
              <Stacker />
            </MusicProvider>
          </div>
        </section>
      </div>
    </>
  );
}
