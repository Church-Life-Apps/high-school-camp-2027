import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { buildKey } from "./photo-rules";
import { deleteObject, presignGet, presignPut } from "./storage";

/** groupId: the small group a leader signed in for (null for the admin, or before groups exist). */
export type Uploader = { role: "admin" | "leader"; name: string | null; groupId: string | null };

export type PhotoView = {
  id: string;
  folder: string;
  url: string;
  name: string;
  uploaderName: string | null;
  createdAt: string;
  /** Set when the photo counts as a group's entry for a small group challenge. */
  challengeId: string | null;
  groupId: string | null;
};

export type FolderSummary = { folder: string; count: number };

/** Records a pending photo and returns a URL the browser uploads the file to. */
export async function createPendingPhoto(input: {
  folder: string;
  originalName: string;
  contentType: string;
  size: number;
  uploader: Uploader;
  /** Set when the photo is a group's entry for a small group challenge. */
  challenge?: { challengeId: string; groupId: string } | null;
}): Promise<{ id: string; uploadUrl: string }> {
  const id = randomUUID();
  const key = buildKey(input.folder, id, input.contentType);
  await db()`
    INSERT INTO photos (id, folder, storage_key, original_name, content_type, size_bytes, uploaded_by, uploader_name,
                        challenge_id, group_id)
    VALUES (${id}, ${input.folder}, ${key}, ${input.originalName}, ${input.contentType}, ${input.size},
            ${input.uploader.role}, ${input.uploader.name},
            ${input.challenge?.challengeId ?? null}, ${input.challenge?.groupId ?? null})
  `;
  const uploadUrl = await presignPut(key, input.contentType, input.size);
  return { id, uploadUrl };
}

export async function pendingPhotoKey(id: string): Promise<string | null> {
  const rows = await db()`SELECT storage_key FROM photos WHERE id = ${id} AND status = 'pending'`;
  return rows.length > 0 ? (rows[0].storage_key as string) : null;
}

export async function markPhotoReady(id: string, size: number) {
  await db()`UPDATE photos SET status = 'ready', size_bytes = ${size} WHERE id = ${id}`;
}

export async function listFolders(): Promise<FolderSummary[]> {
  const rows = await db()`
    SELECT folder, count(*)::int AS n FROM photos
    WHERE status = 'ready'
    GROUP BY folder
    ORDER BY folder
  `;
  return rows.map((r) => ({ folder: r.folder, count: r.n }));
}

export async function listPhotos(folder: string, limit = 200): Promise<PhotoView[]> {
  await removeAbandonedUploads();
  const rows = await db()`
    SELECT id, folder, storage_key, original_name, uploader_name, created_at, challenge_id, group_id FROM photos
    WHERE folder = ${folder} AND status = 'ready'
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return Promise.all(
    rows.map(async (r) => ({
      id: r.id,
      folder: r.folder,
      url: await presignGet(r.storage_key),
      name: r.original_name,
      uploaderName: r.uploader_name,
      createdAt: new Date(r.created_at).toISOString(),
      challengeId: r.challenge_id,
      groupId: r.group_id,
    })),
  );
}

/**
 * Tags a photo as a group's challenge entry and moves it to that challenge's folder
 * (the stored file keeps its key), or removes the tag when target is null.
 */
export async function tagPhoto(id: string, target: { challengeId: string; groupId: string; folder: string } | null) {
  if (target) {
    await db()`
      UPDATE photos SET challenge_id = ${target.challengeId}, group_id = ${target.groupId}, folder = ${target.folder}
      WHERE id = ${id}
    `;
  } else {
    await db()`UPDATE photos SET challenge_id = NULL, group_id = NULL WHERE id = ${id}`;
  }
}

/** Deletes the file first, so a failure never leaves an unlisted file behind. */
export async function deletePhoto(id: string) {
  const rows = await db()`SELECT storage_key FROM photos WHERE id = ${id}`;
  if (rows.length === 0) return;
  await deleteObject(rows[0].storage_key);
  await db()`DELETE FROM photos WHERE id = ${id}`;
}

/** Uploads that never finished (closed tab, lost connection) after a day. */
async function removeAbandonedUploads() {
  const rows = await db()`
    SELECT id, storage_key FROM photos
    WHERE status = 'pending' AND created_at < now() - interval '1 day'
    LIMIT 50
  `;
  for (const r of rows) {
    await deleteObject(r.storage_key);
    await db()`DELETE FROM photos WHERE id = ${r.id}`;
  }
}
