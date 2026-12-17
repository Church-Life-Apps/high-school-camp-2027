import type { Metadata } from "next";
import { listActivities, listGroupOptions } from "../../../lib/camp";
import { AdminFrame, adminGate, DbSetupNotice, Section } from "../AdminFrame";
import { deleteActivityAction } from "../camp-actions";
import ActivityForm from "./ActivityForm";

export const metadata: Metadata = {
  title: "Activities · Admin · HSC/27",
  robots: { index: false, follow: false },
};

export default function ActivitiesPage() {
  return (
    <AdminFrame title="ACTIVITIES" current="/admin/activities">
      <ActivitiesContent />
    </AdminFrame>
  );
}

async function ActivitiesContent() {
  const gate = await adminGate();
  if (gate) return gate;

  const data = await Promise.all([listGroupOptions(), listActivities()]).catch((error) => {
    console.error("activities page load failed:", error);
    return null;
  });
  if (!data) return <DbSetupNotice />;
  const [groups, activities] = data;

  if (groups.length === 0) {
    return (
      <p className="font-sans text-sm text-hsc-ink/60">
        Import small groups on <a href="/admin/groups" className="underline">Small groups</a> first, then track
        activities here.
      </p>
    );
  }

  const nameOf = new Map(groups.map((g) => [g.id, g.name]));
  // Activity points each group has earned, for the summary
  const totals = new Map(groups.map((g) => [g.id, 0]));
  for (const a of activities) for (const [id, p] of Object.entries(a.scores)) totals.set(id, (totals.get(id) ?? 0) + p);

  return (
    <div className="flex flex-col gap-14">
      <Section title="NEW ACTIVITY">
        <div className="rounded-xl border-2 border-dashed border-hsc-ink/15 p-4">
          <ActivityForm groups={groups} />
        </div>
      </Section>

      <Section title={`RESULTS${activities.length > 0 ? ` · ${activities.length} ACTIVITIES` : ""}`}>
        {activities.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">No activities yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {activities.map((a) => {
              const ranked = Object.entries(a.scores).sort((x, y) => y[1] - x[1]);
              const top = ranked[0]?.[1] ?? 0;
              const winners = top > 0 ? ranked.filter(([, p]) => p === top).map(([id]) => nameOf.get(id) ?? id) : [];
              return (
                <li key={a.id} className="rounded-xl bg-white font-sans text-sm">
                  <details>
                    <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                      <span className="min-w-0 flex-1 font-medium">{a.name}</span>
                      <span className="font-semibold text-hsc-navy">
                        {winners.length > 0 ? `🏆 ${winners.join(" & ")}` : "No winner yet"}
                      </span>
                      <span className="text-hsc-ink/60">
                        {ranked
                          .filter(([, p]) => p > 0)
                          .map(([id, p]) => `${nameOf.get(id) ?? id} ${p}`)
                          .join(" · ")}
                      </span>
                      <span className="font-mono text-xs text-hsc-ink/60">Edit</span>
                    </summary>
                    <div className="flex flex-col gap-4 border-t border-hsc-ink/10 p-4">
                      <ActivityForm groups={groups} activity={a} />
                      <form action={deleteActivityAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <button type="submit" className="font-mono text-xs text-hsc-pink-dark hover:underline">
                          Delete this activity
                        </button>
                      </form>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {activities.length > 0 && (
        <Section title="ACTIVITY POINTS BY GROUP">
          <ul className="grid gap-2 font-sans text-sm sm:grid-cols-3 lg:grid-cols-5">
            {[...totals.entries()]
              .sort((x, y) => y[1] - x[1])
              .map(([id, p]) => (
                <li key={id} className="flex justify-between gap-2 rounded-xl bg-white px-4 py-3">
                  <span className="truncate">{nameOf.get(id)}</span>
                  <span className="font-mono tabular-nums">{p}</span>
                </li>
              ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
