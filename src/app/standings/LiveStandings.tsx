"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS, weightShares } from "../../lib/camp-rules";
import type { StandingsResponse } from "../../lib/standings-types";

const POLL_MS = 10_000;

const BAR_COLORS = { verses: "bg-hsc-cyan", activities: "bg-hsc-pink", challenges: "bg-hsc-ice" } as const;
const DOT_COLORS = { verses: "text-hsc-cyan", activities: "text-hsc-pink", challenges: "text-hsc-ice" } as const;

const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" });

/** Team standings, refreshed every 10 seconds. */
export default function LiveStandings() {
  const [data, setData] = useState<StandingsResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/standings", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as StandingsResponse;
        if (!cancelled) {
          setData(body);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }
    // Skip polls while the tab is hidden; catch up as soon as it's visible again
    const poll = () => {
      if (!document.hidden) load();
    };
    load();
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, []);

  if (!data) {
    return <p className="font-sans text-white/70">{error ? "Can't reach the leaderboard. Retrying…" : "Loading…"}</p>;
  }
  if (!data.enabled) return <p className="font-sans text-white/70">The leaderboard isn&apos;t set up yet.</p>;
  if (data.standings.length === 0) return <p className="font-sans text-white/70">No teams yet.</p>;

  const shares = weightShares(data.weights);
  // Bars are drawn relative to the leading team's score
  const top = Math.max(...data.standings.map((s) => s.total), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs tracking-[0.12em] text-white/80">
        {CATEGORIES.map((c) => (
          <span key={c}>
            <span className={DOT_COLORS[c]}>●</span> {CATEGORY_LABELS[c].toUpperCase()} · {shares[c]}%
          </span>
        ))}
        <span className="ml-auto" aria-live="polite">
          {error ? "RECONNECTING…" : `UPDATED ${timeFormat.format(new Date(data.updatedAt)).toUpperCase()}`}
        </span>
      </div>

      <ol className="flex flex-col gap-3">
        {data.standings.map((s) => (
          <li
            key={s.id}
            className={`grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-5 gap-y-3 rounded-2xl px-5 py-4 sm:grid-cols-[4.5rem_minmax(8rem,16rem)_1fr_14rem] ${
              s.rank === 1 ? "bg-white/15 ring-4 ring-hsc-pink" : "bg-white/10"
            }`}
          >
            <span className="font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-none tabular-nums">{s.rank}</span>
            <span className="min-w-0 truncate font-sans text-[clamp(1.25rem,2.2vw,2rem)] font-bold">{s.name}</span>
            {/* One bar per team, split by how much each category adds to the score */}
            <div className="col-span-3 row-start-2 flex flex-col gap-1.5 sm:col-span-1 sm:row-start-1 sm:col-start-3">
              <div className="flex h-4 overflow-hidden rounded-full bg-white/15">
                {CATEGORIES.map((c) => (
                  <div
                    key={c}
                    title={`${CATEGORY_LABELS[c]}: ${s.points[c]} pts → ${s.weighted[c]}`}
                    className={`h-full ${BAR_COLORS[c]} transition-[width] duration-700`}
                    style={{ width: `${top > 0 ? (s.weighted[c] / top) * 100 : 0}%` }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 font-mono text-xs tabular-nums opacity-80">
                {CATEGORIES.map((c) => (
                  <span key={c}>
                    <span className={DOT_COLORS[c]}>●</span> {s.points[c]} pts
                  </span>
                ))}
              </div>
            </div>
            <span className="col-start-3 row-start-1 text-right font-display text-[clamp(1.75rem,3.5vw,3rem)] leading-none tabular-nums sm:col-start-4">
              {s.total.toFixed(1)}
            </span>
          </li>
        ))}
      </ol>
      <p className="font-sans text-xs text-white/60">
        Each team&apos;s points in every category are multiplied by that category&apos;s weight and added up into the
        big number. The bar shows how much each category adds.
      </p>
    </div>
  );
}
