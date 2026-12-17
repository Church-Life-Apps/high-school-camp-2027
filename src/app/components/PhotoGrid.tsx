import { deletePhotoAction } from "../actions/photos";
import type { PhotoView } from "../../lib/photos";

/** Grid of photos from listPhotos(). Pass canDelete only on admin pages. */
export default function PhotoGrid({ photos, canDelete = false }: { photos: PhotoView[]; canDelete?: boolean }) {
  if (photos.length === 0) {
    return <p className="font-sans text-sm text-hsc-ink/60">No photos in this folder yet.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {photos.map((photo) => (
        <li key={photo.id} className="flex flex-col gap-1 font-sans text-xs">
          <a href={photo.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg bg-white">
            {/* Signed URLs from a private bucket: a plain img, not next/image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={photo.name} loading="lazy" className="aspect-square w-full object-cover" />
          </a>
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-hsc-ink/60">{photo.uploaderName ?? photo.name}</span>
            {canDelete && (
              <form action={deletePhotoAction}>
                <input type="hidden" name="id" value={photo.id} />
                <button type="submit" className="font-mono text-hsc-pink-dark hover:underline">
                  Delete
                </button>
              </form>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
