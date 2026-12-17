import type { Metadata } from "next";
import { knownVerses, listGroups, listVersePoints, recentVerses } from "../../../lib/camp";
import { DEFAULT_VERSE_POINTS } from "../../../lib/camp-rules";
import { AdminFrame, adminGate, DbSetupNotice, Section } from "../AdminFrame";
import { importVersePointsAction, importVersesAction, removeVerseAction } from "../camp-actions";
import JsonImport from "../JsonImport";
import VerseForm from "./VerseForm";

export const metadata: Metadata = {
  title: "Verses · Admin · HSC/27",
  robots: { index: false, follow: false },
};

const EXAMPLE = JSON.stringify(
  {
    Eagles: { "Ana Park": ["John 3:16", "Psalm 23:1"], "Ben Cho": ["John 3:16"] },
    Hawks: { "Dana Liu": ["Romans 8:28"] },
  },
  null,
  2,
);

const POINTS_EXAMPLE = JSON.stringify({ "John 3:16": 5, "Psalm 23:1": 3, "Romans 8:28": 4, "Philippians 4:13": 2 }, null, 2);

const timeFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

export default function VersesPage() {
  return (
    <AdminFrame title="VERSES" current="/admin/verses">
      <VersesContent />
    </AdminFrame>
  );
}

async function VersesContent() {
  const gate = await adminGate();
  if (gate) return gate;

  const data = await Promise.all([listGroups(), knownVerses(), recentVerses(), listVersePoints()]).catch((error) => {
    console.error("verses page load failed:", error);
    return null;
  });
  if (!data) return <DbSetupNotice />;
  const [groups, memorized, recent, versePoints] = data;
  const pointsOf = Object.fromEntries(versePoints.map((v) => [v.reference.toLowerCase(), v.points]));
  const pointsFor = (reference: string) => pointsOf[reference.toLowerCase()] ?? DEFAULT_VERSE_POINTS;
  // Suggest listed verses first, then anything else already recorded
  const listed = new Set(versePoints.map((v) => v.reference.toLowerCase()));
  const suggestions = [...versePoints.map((v) => v.reference), ...memorized.filter((v) => !listed.has(v.toLowerCase()))];

  const pointsSection = (
    <Section title={`VERSE POINTS${versePoints.length > 0 ? ` · ${versePoints.length} VERSES` : ""}`}>
      {versePoints.length === 0 ? (
        <p className="font-sans text-sm text-hsc-ink/60">
          No verse list yet: every memorized verse is worth {DEFAULT_VERSE_POINTS} point. Upload one below.
        </p>
      ) : (
        <ul className="grid gap-2 font-sans text-sm sm:grid-cols-2 lg:grid-cols-4">
          {versePoints.map((v) => (
            <li key={v.reference} className="flex justify-between gap-2 rounded-xl bg-white px-4 py-2.5">
              <span className="min-w-0 truncate">
                {v.reference} <span className="text-xs text-hsc-ink/60">· {v.memorized} memorized</span>
              </span>
              <span className="font-mono tabular-nums">{v.points} pts</span>
            </li>
          ))}
        </ul>
      )}
      <JsonImport
        id="verse-points-json"
        action={importVersePointsAction}
        example={POINTS_EXAMPLE}
        buttonLabel="Upload verse points"
        note={`Replaces the verse list. Recorded verses are kept and their points follow the new list. A memorized verse that isn't listed is worth ${DEFAULT_VERSE_POINTS} point.`}
      />
    </Section>
  );

  if (groups.length === 0) {
    return (
      <div className="flex flex-col gap-14">
        <p className="font-sans text-sm text-hsc-ink/60">
          Import small groups on <a href="/admin/groups" className="underline">Small groups</a> to record who memorized
          what.
        </p>
        {pointsSection}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-14">
      <Section title="RECORD VERSE MEMORIZATION">
        <VerseForm groups={groups} knownVerses={suggestions} versePoints={pointsOf} />
      </Section>

      {recent.length > 0 && (
        <Section title="RECENTLY RECORDED">
          <ul className="divide-y divide-hsc-ink/10 rounded-xl bg-white font-sans text-sm">
            {recent.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{v.member}</span>{" "}
                  <span className="text-hsc-ink/60">({v.group})</span> · {v.reference}{" "}
                  <span className="font-mono text-xs text-hsc-ink/60">+{pointsFor(v.reference)}</span>
                </span>
                <span className="text-hsc-ink/60">{timeFormat.format(new Date(v.createdAt))}</span>
                <form action={removeVerseAction}>
                  <input type="hidden" name="id" value={v.id} />
                  <button type="submit" className="font-mono text-xs text-hsc-pink-dark hover:underline">
                    Undo
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {pointsSection}

      <Section title="IMPORT MEMORIZED VERSES">
        <JsonImport
          id="verses-json"
          action={importVersesAction}
          example={EXAMPLE}
          buttonLabel="Import verses"
          note="Adds verses; nothing is removed. Groups and members are matched by name. Verses a member already has are skipped, so importing the same file twice is safe."
        />
      </Section>
    </div>
  );
}
