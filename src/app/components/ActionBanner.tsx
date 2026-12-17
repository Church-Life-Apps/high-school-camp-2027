import Marquee from "./Marquee";

const TICKER_COLORS = ["text-cyan", "text-yellow", "text-pink"];

// Action Banner (components.md): ticker marquee. The leader and leaderboard links live in the main nav.
export default function ActionBanner() {
  return (
    <section aria-label="Announcement" className="relative h-11 overflow-hidden bg-electric">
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
    </section>
  );
}
