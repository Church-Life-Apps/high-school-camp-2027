import type { Metadata } from "next";
import { challengeCompletions, listChallenges, listGroups } from "../../../lib/camp";
import { challengeFolder } from "../../../lib/camp-rules";
import { missingPhotoEnv } from "../../../lib/env";
import ChallengeUploader from "../../components/ChallengeUploader";
import PhotoSetupNotice from "../../components/PhotoSetupNotice";
import { AdminFrame, adminGate, DbSetupNotice, Section } from "../AdminFrame";
import { importChallengesAction } from "../camp-actions";
import JsonImport from "../JsonImport";

export const metadata: Metadata = {
  title: "SG challenges · Admin · HSC/27",
  robots: { index: false, follow: false },
};

const EXAMPLE = JSON.stringify(
  {
    challenges: [
      { title: "Human pyramid", description: "Everyone in the group, at least 3 levels.", points: 10 },
      { title: "Selfie with a speaker", points: 5 },
      { id: "sunrise", title: "Watch the sunrise together", points: 15 },
    ],
  },
  null,
  2,
);

export default function ChallengesPage() {
  return (
    <AdminFrame title="SG CHALLENGES" current="/admin/challenges">
      <ChallengesContent />
    </AdminFrame>
  );
}

async function ChallengesContent() {
  const gate = await adminGate();
  if (gate) return gate;

  const data = await Promise.all([listChallenges(), listGroups(), challengeCompletions()]).catch((error) => {
    console.error("challenges page load failed:", error);
    return null;
  });
  if (!data) return <DbSetupNotice />;
  const [challenges, groups, completions] = data;
  const missingPhotos = missingPhotoEnv();

  return (
    <div className="flex flex-col gap-14">
      {challenges.length > 0 && groups.length > 0 && (
        <Section title="UPLOAD CHALLENGE PHOTOS">
          {missingPhotos.length > 0 ? (
            <PhotoSetupNotice missing={missingPhotos} />
          ) : (
            <ChallengeUploader
              groups={groups.map((g) => ({ id: g.id, name: g.name }))}
              challenges={challenges}
              completions={completions}
            />
          )}
        </Section>
      )}

      <Section title="PROGRESS">
        {challenges.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">No challenges yet. Import them below.</p>
        ) : groups.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">
            Import small groups on <a href="/admin/groups" className="underline">Small groups</a> to track who
            completed what.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white">
            <table className="w-full border-collapse font-sans text-sm">
              <thead>
                <tr className="border-b border-hsc-ink/10 text-left">
                  <th className="px-4 py-3 font-mono text-xs font-medium tracking-[0.12em]">CHALLENGE</th>
                  <th className="px-3 py-3 font-mono text-xs font-medium tracking-[0.12em]">PTS</th>
                  {groups.map((g) => (
                    <th key={g.id} className="px-3 py-3 text-center font-mono text-xs font-medium whitespace-nowrap">
                      {g.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {challenges.map((c) => (
                  <tr key={c.id} className="border-b border-hsc-ink/5 last:border-0">
                    <td className="px-4 py-2.5">
                      <p className="font-medium">{c.title}</p>
                      {c.description && <p className="text-xs text-hsc-ink/60">{c.description}</p>}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{c.points}</td>
                    {groups.map((g) => {
                      const count = completions[c.id]?.[g.id] ?? 0;
                      return (
                        <td key={g.id} className="px-3 py-2.5 text-center">
                          {count > 0 ? (
                            <a
                              href={`/admin/photos?folder=${encodeURIComponent(challengeFolder(c.id, g.id))}`}
                              title={`${count} photo${count === 1 ? "" : "s"}: view or delete`}
                              className="inline-block rounded-full bg-hsc-royal px-2.5 py-0.5 font-mono text-xs text-white hover:bg-hsc-navy"
                            >
                              ✓ {count}
                            </a>
                          ) : (
                            <span className="text-hsc-ink/20">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="font-sans text-xs text-hsc-ink/60">
          A group completes a challenge once it has at least one photo for it. To reject an entry, open it and delete
          the photos.
        </p>
      </Section>

      <Section title="IMPORT CHALLENGES">
        <JsonImport
          id="challenges-json"
          action={importChallengesAction}
          example={EXAMPLE}
          buttonLabel="Import challenges"
        />
      </Section>
    </div>
  );
}
