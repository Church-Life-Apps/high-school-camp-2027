import type { Metadata } from "next";
import type { ReactNode } from "react";
import { loadStandings } from "../../../lib/camp";
import { weightShares } from "../../../lib/camp-rules";
import { AdminFrame, adminGate, DbSetupNotice, Section } from "../AdminFrame";
import WeightsForm from "./WeightsForm";

export const metadata: Metadata = {
  title: "Scores · Admin · HSC/27",
  robots: { index: false, follow: false },
};

export default function ScoresPage() {
  return (
    <AdminFrame title="SCORES" current="/admin/scores">
      <ScoresContent />
    </AdminFrame>
  );
}

async function ScoresContent() {
  const gate = await adminGate();
  if (gate) return gate;

  const data = await loadStandings().catch((error) => {
    console.error("scores page load failed:", error);
    return null;
  });
  if (!data) return <DbSetupNotice />;
  const { standings, weights } = data;
  const shares = weightShares(weights);

  return (
    <div className="flex flex-col gap-14">
      <Section
        title="STANDINGS"
        aside={
          <a href="/standings" target="_blank" className="font-mono text-sm font-semibold text-hsc-navy hover:underline">
            Open live leaderboard ↗
          </a>
        }
      >
        {standings.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">
            No groups yet. Import them on <a href="/admin/groups" className="underline">Small groups</a>.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white">
            <table className="w-full border-collapse font-sans text-sm">
              <thead>
                <tr className="border-b border-hsc-ink/10 text-left font-mono text-xs tracking-[0.12em]">
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-3 py-3 font-medium">GROUP</th>
                  <th className="px-3 py-3 text-right font-medium">VERSES × {shares.verses}%</th>
                  <th className="px-3 py-3 text-right font-medium">ACTIVITIES × {shares.activities}%</th>
                  <th className="px-3 py-3 text-right font-medium">SG CHALLENGES × {shares.challenges}%</th>
                  <th className="px-4 py-3 text-right font-medium">SCORE</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((s) => (
                  <tr key={s.id} className="border-b border-hsc-ink/5 last:border-0">
                    <td className="px-4 py-3 font-mono">{s.rank}</td>
                    <td className="px-3 py-3 font-medium">{s.name}</td>
                    <Cell points={s.points.verses} weighted={s.weighted.verses}>
                      {s.verses} verse{s.verses === 1 ? "" : "s"}
                    </Cell>
                    <Cell points={s.points.activities} weighted={s.weighted.activities} />
                    <Cell points={s.points.challenges} weighted={s.weighted.challenges}>
                      {s.challengesDone} done
                    </Cell>
                    <td className="px-4 py-3 text-right font-display text-2xl tabular-nums">{s.total.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="font-sans text-xs text-hsc-ink/60">
          Each column adds up that category&apos;s points, then multiplies by its weight share. Score = the three weighted
          numbers added together.
        </p>
      </Section>

      <Section title="WEIGHTS">
        <WeightsForm weights={weights} />
      </Section>
    </div>
  );
}

function Cell({ points, weighted, children }: { points: number; weighted: number; children?: ReactNode }) {
  return (
    <td className="px-3 py-3 text-right">
      <span className="font-display text-xl tabular-nums">{points}</span>
      <span className="block text-xs text-hsc-ink/60">
        → {weighted.toFixed(1)}
        {children ? <> · {children}</> : null}
      </span>
    </td>
  );
}
