"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { finishPhotoUpload, startPhotoUpload } from "../actions/photos";
import { ALLOWED_TYPES, MAX_BYTES, normalizeFolder } from "../../lib/photo-rules";

type Props = {
  /** Upload everything into this folder (no folder field shown). */
  folder?: string;
  /** Otherwise: existing folders to suggest in the folder field. */
  folders?: string[];
  /** Starting value for the folder field. */
  defaultFolder?: string;
  /** Tags every photo as this group's entry for this challenge (the server picks the folder). */
  challenge?: { challengeId: string; groupId: string };
};

type Item = {
  key: string;
  name: string;
  progress: number;
  state: "waiting" | "uploading" | "done" | "error";
  error?: string;
};

const PARALLEL = 3;
const MAX_EDGE = 2400;
const JPEG_QUALITY = 0.85;
// Files already this small and within MAX_EDGE are uploaded unchanged
const KEEP_UNDER_BYTES = 1.5 * 1024 * 1024;

/**
 * Reusable photo uploader. Shrinks large photos in the browser, then sends
 * each one straight to storage with a progress bar. Works on any page whose
 * visitors pass requireUploader() (the admin pages and /upload).
 */
export default function PhotoUploader({ folder: fixedFolder, folders = [], defaultFolder = "", challenge }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState(defaultFolder);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [folderError, setFolderError] = useState("");

  const update = (key: string, patch: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  async function uploadAll(files: File[]) {
    if (busy || files.length === 0) return;
    const target = normalizeFolder(fixedFolder ?? folder);
    if (!target) {
      setFolderError("Enter a folder like 2027/groups/eagles (letters, numbers and dashes).");
      return;
    }
    setFolderError("");
    if (!fixedFolder) setFolder(target);

    const queue = files.map((file, i) => ({ file, key: `${Date.now()}-${i}-${file.name}` }));
    setItems(queue.map(({ file, key }) => ({ key, name: file.name, progress: 0, state: "waiting" })));
    setBusy(true);

    let next = 0;
    const worker = async () => {
      while (next < queue.length) {
        const { file, key } = queue[next++];
        update(key, { state: "uploading" });
        try {
          await uploadOne(file, target, challenge, (progress) => update(key, { progress }));
          update(key, { state: "done", progress: 1 });
        } catch (error) {
          update(key, { state: "error", error: (error as Error).message });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, queue.length) }, worker));

    setBusy(false);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  const done = items.filter((i) => i.state === "done").length;
  const failed = items.filter((i) => i.state === "error").length;

  return (
    <div className="flex flex-col gap-4 font-sans">
      {!fixedFolder && (
        <div className="flex max-w-md flex-col gap-2">
          <label htmlFor="photo-folder" className="font-mono text-xs font-medium tracking-[0.16em]">
            FOLDER
          </label>
          <input
            id="photo-folder"
            list="photo-folder-options"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="2027/groups/eagles"
            disabled={busy}
            className="h-12 rounded-xl border-4 border-hsc-royal bg-white px-4 text-base focus:border-hsc-bright focus:outline-none"
          />
          <datalist id="photo-folder-options">
            {folders.map((f) => (
              <option key={f} value={f} />
            ))}
          </datalist>
          <p role="alert" className="min-h-5 text-sm font-medium text-hsc-pink-dark">
            {folderError}
          </p>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadAll(Array.from(e.dataTransfer.files));
        }}
        className={`flex flex-col items-center gap-3 rounded-xl border-4 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? "border-hsc-bright bg-hsc-bright/10" : "border-hsc-royal/40 bg-white"
        }`}
      >
        <p>Drag photos here, or</p>
        <label
          className={`rounded-full bg-hsc-navy px-6 py-3 font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-royal ${
            busy ? "cursor-wait opacity-70" : "cursor-pointer"
          }`}
        >
          {busy ? "Uploading…" : "Choose photos"}
          <input
            ref={input}
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            disabled={busy}
            onChange={(e) => uploadAll(Array.from(e.target.files ?? []))}
            className="sr-only"
          />
        </label>
        <p className="text-xs text-hsc-ink/60">
          JPEG, PNG, WebP, GIF or HEIC. Large photos are shrunk before uploading.
        </p>
      </div>

      {items.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-[0.12em]" aria-live="polite">
            {done} OF {items.length} UPLOADED{failed > 0 ? ` · ${failed} FAILED` : ""}
          </p>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.key} className="rounded-lg bg-white px-4 py-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">{item.name}</span>
                  <span className={item.state === "error" ? "text-hsc-pink-dark" : "text-hsc-ink/60"}>
                    {item.state === "error"
                      ? item.error
                      : item.state === "done"
                        ? "Done"
                        : item.state === "waiting"
                          ? "Waiting"
                          : `${Math.round(item.progress * 100)}%`}
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded bg-hsc-ink/10">
                  <div
                    className={`h-full ${item.state === "error" ? "bg-hsc-pink-dark" : "bg-hsc-royal"}`}
                    style={{ width: `${Math.round(item.progress * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

async function uploadOne(
  file: File,
  folder: string,
  challenge: Props["challenge"],
  onProgress: (fraction: number) => void,
) {
  const original = withType(file);
  if (!ALLOWED_TYPES[original.type]) throw new Error("Not a supported image type");
  const blob = await shrink(original);
  if (blob.size > MAX_BYTES) throw new Error(`Too large (max ${MAX_BYTES / 1024 / 1024}MB)`);

  const start = await startPhotoUpload({
    folder,
    filename: file.name,
    contentType: blob.type,
    size: blob.size,
    ...challenge,
  });
  if (!start.ok) throw new Error(start.error);

  await put(start.uploadUrl, blob, onProgress);

  const finish = await finishPhotoUpload(start.id);
  if (!finish.ok) throw new Error("Upload didn't finish. Try again.");
}

/** Some browsers leave HEIC files without a type; fill it in from the extension. */
function withType(file: File): Blob {
  if (file.type) return file;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "heic" || ext === "heif") return new Blob([file], { type: `image/${ext}` });
  return file;
}

/**
 * Resizes to MAX_EDGE on the long side and re-encodes as JPEG. Falls back to
 * the original when the browser can't decode it (e.g. HEIC outside Safari),
 * when it's a GIF (could be animated), or when it's already small.
 */
async function shrink(file: Blob): Promise<Blob> {
  if (file.type === "image/gif") return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }
  try {
    const longEdge = Math.max(bitmap.width, bitmap.height);
    if (longEdge <= MAX_EDGE && file.size <= KEEP_UNDER_BYTES) return file;
    const scale = Math.min(1, MAX_EDGE / longEdge);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    // JPEG has no transparency; give see-through PNGs a white background
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    return jpeg && jpeg.size < file.size ? jpeg : file;
  } finally {
    bitmap.close();
  }
}

/** PUT with upload progress (fetch can't report upload progress). */
function put(url: string, blob: Blob, onProgress: (fraction: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", blob.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection."));
    xhr.send(blob);
  });
}
