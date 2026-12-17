// Upload rules shared by the browser uploader and the server.
// No server-only import: the client checks these too, before uploading.

/** Image types we accept, mapped to the file extension used in storage. */
export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
};

/** Largest file accepted, after the browser has shrunk it. */
export const MAX_BYTES = 25 * 1024 * 1024;

const SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_DEPTH = 5;
const MAX_FOLDER_LENGTH = 200;

/**
 * Turns user input like " 2027/Groups/Eagles/ " into "2027/groups/eagles".
 * Returns null if it isn't a valid folder: each part may only use a–z, 0–9
 * and single dashes, so paths like "../x" or "a//b" are rejected.
 */
export function normalizeFolder(input: string): string | null {
  const folder = input.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!folder || folder.length > MAX_FOLDER_LENGTH) return null;
  const parts = folder.split("/");
  if (parts.length > MAX_DEPTH) return null;
  if (!parts.every((part) => SEGMENT.test(part))) return null;
  return folder;
}

/** Object key in the bucket. The folder must already be normalized. */
export function buildKey(folder: string, id: string, contentType: string): string {
  const ext = ALLOWED_TYPES[contentType];
  if (!ext) throw new Error(`Unsupported image type: ${contentType}`);
  return `photos/${folder}/${id}.${ext}`;
}
