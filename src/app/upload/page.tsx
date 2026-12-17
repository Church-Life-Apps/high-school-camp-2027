import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { missingEnv, missingPhotoEnv } from "../../lib/env";
import { normalizeFolder } from "../../lib/photo-rules";
import { listFolders, listPhotos } from "../../lib/photos";
import { currentLeader } from "../../lib/uploader-session";
import { challengeCompletions, listChallenges, listGroupOptions } from "../../lib/camp";
import ChallengeUploader from "../components/ChallengeUploader";
import PhotoFolderList from "../components/PhotoFolderList";
import PhotoGrid from "../components/PhotoGrid";
import PhotoSetupNotice from "../components/PhotoSetupNotice";
import PhotoUploader from "../components/PhotoUploader";
import { leaderLogout } from "./actions";
import LeaderLoginForm from "./LeaderLoginForm";

// Photo uploads for small group leaders, linked from the homepage banner.
export const metadata: Metadata = {
  title: "Upload photos · HSC/27",
  robots: { index: false, follow: false },
};

export default function UploadPage({ searchParams }: PageProps<"/upload">) {
  return (
    <section className="min-h-screen bg-hsc-cream px-page pt-16 pb-24 text-hsc-ink">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-10">
        <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none">UPLOAD PHOTOS</h1>
        <Suspense fallback={<p className="font-sans">Loading…</p>}>
          <UploadContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function UploadContent({ searchParams }: { searchParams: PageProps<"/upload">["searchParams"] }) {
  await connection();
  const missing = [...missingEnv(), ...missingPhotoEnv()];
  if (missing.length > 0) return <PhotoSetupNotice missing={missing} />;
  const leader = await currentLeader();
  // [] if the camp tables don't exist yet: leaders then sign in without a group
  const groups = await listGroupOptions().catch(() => []);
  if (!leader) return <LeaderLoginForm groups={groups} />;
  const group = groups.find((g) => g.id === leader.groupId) ?? null;

  const params = await searchParams;
  const selected = typeof params.folder === "string" ? normalizeFolder(params.folder) : null;
  const [folders, photos, camp] = await Promise.all([
    listFolders(),
    selected ? listPhotos(selected, 50) : null,
    // null if the camp tables don't exist yet: the challenge section is then left out
    Promise.all([listChallenges(), challengeCompletions()]).catch(() => null),
  ]);
  const [challenges, completions] = camp ?? [[], {}];
  const showChallenges = challenges.length > 0;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-3 font-sans">
        <p>
          Signed in as <span className="font-semibold">{leader.name}</span>
          {group && (
            <>
              {" "}
              for <span className="font-semibold">{group.name}</span>
            </>
          )}
        </p>
        <form action={leaderLogout}>
          <button type="submit" className="rounded-full px-5 py-2 font-mono text-sm font-semibold hover:bg-hsc-ink/10">
            Sign out
          </button>
        </form>
      </div>

      {/* Side by side on wide screens, stacked on phones */}
      <div className={`grid items-start gap-6 ${showChallenges ? "lg:grid-cols-2" : ""}`}>
        {showChallenges && (
          <Panel title="SMALL GROUP CHALLENGES">
            {group ? (
              <>
                <p className="font-sans text-sm text-hsc-ink/70">
                  Pick the challenge {group.name} finished, then upload the photo. It counts toward your group&apos;s
                  score on the leaderboard.
                </p>
                <ChallengeUploader groups={[group]} fixedGroup={group} challenges={challenges} completions={completions} />
              </>
            ) : (
              <p className="font-sans text-sm text-hsc-ink/70">
                To enter challenges, sign out and sign in again choosing your small group.
              </p>
            )}
          </Panel>
        )}
        <Panel title={showChallenges ? "OTHER PHOTOS" : "UPLOAD"}>
          <p className="font-sans text-sm text-hsc-ink/70">
            Pick your group&apos;s folder from the list, or type a new one like <code>2027/groups/eagles</code>.
          </p>
          <PhotoUploader folders={folders.map((f) => f.folder)} defaultFolder={selected ?? ""} />
        </Panel>
      </div>

      {folders.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">FOLDERS</h2>
          <PhotoFolderList folders={folders} selected={selected} basePath="/upload" />
        </div>
      )}

      {selected && photos && (
        <div className="flex flex-col gap-4">
          <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">RECENT IN {selected.toUpperCase()}</h2>
          <PhotoGrid photos={photos} />
        </div>
      )}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-hsc-ink/10 p-5 sm:p-6">
      <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">{title}</h2>
      {children}
    </section>
  );
}
