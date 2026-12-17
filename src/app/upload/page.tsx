import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { missingEnv, missingPhotoEnv } from "../../lib/env";
import { normalizeFolder } from "../../lib/photo-rules";
import { listFolders, listPhotos } from "../../lib/photos";
import { currentLeader } from "../../lib/uploader-session";
import PhotoFolderList from "../components/PhotoFolderList";
import PhotoGrid from "../components/PhotoGrid";
import PhotoSetupNotice from "../components/PhotoSetupNotice";
import PhotoUploader from "../components/PhotoUploader";
import { leaderLogout } from "./actions";
import LeaderLoginForm from "./LeaderLoginForm";

// Photo uploads for small group leaders. Not linked anywhere; leaders get the URL directly.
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
  if (!leader) return <LeaderLoginForm />;

  const params = await searchParams;
  const selected = typeof params.folder === "string" ? normalizeFolder(params.folder) : null;
  const [folders, photos] = await Promise.all([listFolders(), selected ? listPhotos(selected, 50) : null]);

  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-wrap items-center justify-between gap-3 font-sans">
        <p>
          Signed in as <span className="font-semibold">{leader.name}</span>
        </p>
        <form action={leaderLogout}>
          <button type="submit" className="rounded-full px-5 py-2 font-mono text-sm font-semibold hover:bg-hsc-ink/10">
            Sign out
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">UPLOAD</h2>
        <p className="max-w-xl font-sans text-sm text-hsc-ink/70">
          Pick your group&apos;s folder from the list, or type a new one like <code>2027/groups/eagles</code>.
        </p>
        <PhotoUploader folders={folders.map((f) => f.folder)} defaultFolder={selected ?? ""} />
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
