import Link from "next/link";
import Marquee from "./Marquee";
import { FOCUS } from "./ui";
import { REGISTER_HREF, SUBMIT_PHOTO_HREF } from "../site";

const TICKER_COLORS = ["text-cyan", "text-yellow", "text-pink"];

const BUTTON = `rounded bg-black px-4 py-2 font-mono text-sm font-semibold whitespace-nowrap text-white uppercase transition-colors hover:bg-near-black hover:text-[#d8d8d8] ${FOCUS}`;

// Action Banner (components.md): ticker marquee behind two buttons.
export default function ActionBanner() {
  return (
    <section aria-label="Announcement" className="relative flex items-center justify-center gap-1 overflow-hidden bg-electric py-1">
      <p className="sr-only">HSC/27 is under way!</p>
      <div aria-hidden className="absolute inset-y-0 left-0 flex items-center">
        <Marquee animation="motion-safe:animate-marquee-fast">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`pr-2 font-display text-[28px] leading-none whitespace-nowrap uppercase ${TICKER_COLORS[i % 3]}`}>
              HSC/27 IS UNDER WAY!
            </span>
          ))}
        </Marquee>
      </div>

      <Link href={SUBMIT_PHOTO_HREF} className={`relative ${BUTTON}`}>
        Submit a photo
      </Link>
      {/* The design's label here is the placeholder "Text" (README Q-10). */}
      <Link href={REGISTER_HREF} className={`relative ${BUTTON}`}>
        Register
      </Link>
    </section>
  );
}
