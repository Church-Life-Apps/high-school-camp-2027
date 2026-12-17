import type { Metadata } from "next";
import LiveStandings from "./LiveStandings";

// Live team leaderboard for a screen at camp. Not linked anywhere.
export const metadata: Metadata = {
  title: "Leaderboard · HSC/27",
  robots: { index: false, follow: false },
};

export default function StandingsPage() {
  return (
    <section className="min-h-screen bg-hsc-navy px-page pt-14 pb-24 text-white">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-10">
        <h1 className="font-display text-[clamp(2rem,5vw,4.5rem)] leading-none">
          LEADERBOARD<span className="text-hsc-pink">/27</span>
        </h1>
        <LiveStandings />
      </div>
    </section>
  );
}
