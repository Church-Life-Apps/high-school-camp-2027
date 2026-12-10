import Logo from "./Logo";
import Marquee from "./Marquee";
import { BANNER_SEGMENTS } from "../site";

type Segment = (typeof BANNER_SEGMENTS)[number];

// Footer Banner Segment (components.md): tag + label, Past or Current colors.
function BannerSegment({ tag, text, current }: Segment) {
  return (
    <li className="flex h-[25px] shrink-0 items-stretch whitespace-nowrap">
      <span className={`flex items-center gap-1 py-1 pr-1 pl-1.5 text-white ${current ? "bg-[#00a1c5]" : "bg-violet"}`}>
        <Logo className="text-[11px]" />
        <span className="font-logo text-sm leading-[1.2]">{tag}</span>
      </span>
      <span className={`flex items-center gap-3 px-3 font-mono text-sm text-white/90 ${current ? "bg-[#006f88]" : "bg-indigo"}`}>
        {text}
        <span aria-hidden>{current ? "//" : "➤"}</span>
      </span>
    </li>
  );
}

export default function FooterBanner() {
  return (
    <section aria-label="High School Camp themes" className="overflow-hidden">
      {/* HSC strip: 32px text in a 22px row, cropped on purpose */}
      <div aria-hidden className="flex h-[22px] items-center overflow-hidden bg-pink-strip">
        <Marquee animation="motion-safe:animate-marquee-reverse">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="pr-2 font-display text-[32px] leading-none whitespace-pre text-pink-strip-text uppercase">
              HIGH SCHOOL CAMP{" "}
            </span>
          ))}
        </Marquee>
      </div>

      <Marquee animation="motion-safe:animate-marquee">
        <ul className="flex">
          {[...BANNER_SEGMENTS, ...BANNER_SEGMENTS].map((segment, i) => (
            <BannerSegment key={i} {...segment} />
          ))}
        </ul>
      </Marquee>
    </section>
  );
}
