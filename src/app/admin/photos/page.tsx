import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { isAdmin } from "../../../lib/admin-session";
import { missingEnv, missingPhotoEnv } from "../../../lib/env";
import { normalizeFolder } from "../../../lib/photo-rules";
import { listFolders, listPhotos } from "../../../lib/photos";
import { listChallenges, listGroupOptions } from "../../../lib/camp";
import PhotoFolderList from "../../components/PhotoFolderList";
import PhotoGrid from "../../components/PhotoGrid";
import PhotoUploader from "../../components/PhotoUploader";
import LoginForm from "../LoginForm";
import MissingSetup from "../../components/PhotoSetupNotice";
import { AdminNav } from "../AdminFrame";

export const metadata: Metadata = {
  title: "Photos · Admin · HSC/27",
  robots: { index: false, follow: false },
};

export default function AdminPhotosPage({ searchParams }: PageProps<"/admin/photos">) {
  return (
    <section className="min-h-screen bg-hsc-cream px-page pt-16 pb-24 text-hsc-ink">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-10">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none">PHOTOS</h1>
          <AdminNav current="/admin/photos" />
        </div>
        <Suspense fallback={<p className="font-sans">Loading…</p>}>
          <PhotosContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function PhotosContent({ searchParams }: { searchParams: PageProps<"/admin/photos">["searchParams"] }) {
  await connection();
  const missing = [...missingEnv(), ...missingPhotoEnv()];
  if (missing.length > 0) return <MissingSetup missing={missing} />;
  if (!(await isAdmin())) return <LoginForm />;

  const params = await searchParams;
  const selected = typeof params.folder === "string" ? normalizeFolder(params.folder) : null;
  const [folders, photos, challenges, groups] = await Promise.all([
    listFolders(),
    selected ? listPhotos(selected) : null,
    listChallenges(),
    listGroupOptions(),
  ]);
  // Tagging needs at least one challenge and one group
  const tagOptions = challenges.length > 0 && groups.length > 0 ? { challenges, groups } : undefined;

  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">UPLOAD</h2>
        <PhotoUploader folders={folders.map((f) => f.folder)} defaultFolder={selected ?? ""} />
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">FOLDERS</h2>
        <PhotoFolderList folders={folders} selected={selected} basePath="/admin/photos" />
      </div>

      {selected && photos && (
        <div className="flex flex-col gap-4">
          <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">{selected.toUpperCase()}</h2>
          {tagOptions && (
            <p className="font-sans text-xs text-hsc-ink/60">
              Tag a photo to a challenge and group to count it on the scores. It moves to that challenge&apos;s folder.
            </p>
          )}
          <PhotoGrid photos={photos} canDelete tagOptions={tagOptions} />
        </div>
      )}
    </div>
  );
}
