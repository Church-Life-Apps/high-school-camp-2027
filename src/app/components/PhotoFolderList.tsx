import type { FolderSummary } from "../../lib/photos";

/** Folder links like 2027/groups/eagles (12). basePath is the page they open, e.g. /admin/photos. */
export default function PhotoFolderList({
  folders,
  selected,
  basePath,
}: {
  folders: FolderSummary[];
  selected: string | null;
  basePath: string;
}) {
  if (folders.length === 0) {
    return <p className="font-sans text-sm text-hsc-ink/60">No photos uploaded yet.</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2 font-mono text-sm">
      {folders.map((f) => (
        <li key={f.folder}>
          <a
            href={`${basePath}?folder=${encodeURIComponent(f.folder)}`}
            className={`block rounded-full border-2 px-4 py-1.5 ${
              f.folder === selected ? "border-hsc-navy bg-hsc-navy text-white" : "border-hsc-navy/30 hover:border-hsc-navy"
            }`}
          >
            {f.folder} <span className="opacity-60">({f.count})</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
