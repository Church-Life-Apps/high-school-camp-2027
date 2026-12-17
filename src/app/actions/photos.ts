"use server";

import "server-only";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../lib/admin-session";
import { ALLOWED_TYPES, MAX_BYTES, normalizeFolder } from "../../lib/photo-rules";
import { createPendingPhoto, deletePhoto, markPhotoReady, pendingPhotoKey, tagPhoto } from "../../lib/photos";
import { headObject } from "../../lib/storage";
import { challengeTarget } from "../../lib/camp";
import { requireUploader } from "../../lib/uploader-session";

// Shared by every page that uploads photos (admin, leaders, and later others).
// The file itself goes from the browser straight to storage:
//   1. startPhotoUpload: checks the request and returns a short-lived upload URL
//   2. the browser PUTs the file to that URL
//   3. finishPhotoUpload: checks the file arrived and marks it ready

export type StartUploadResult = { ok: true; id: string; uploadUrl: string } | { ok: false; error: string };

const MAX_NAME = 200;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function startPhotoUpload(input: {
  folder: string;
  filename: string;
  contentType: string;
  size: number;
  /** For a challenge photo: both ids. The folder is then chosen from them. */
  challengeId?: string;
  groupId?: string;
}): Promise<StartUploadResult> {
  const uploader = await requireUploader();

  const isChallenge = Boolean(input.challengeId || input.groupId);
  // Leaders can only enter challenges for the group they signed in with
  if (isChallenge && uploader.role === "leader" && !uploader.groupId) {
    return { ok: false, error: "Sign out, then sign in again choosing your small group." };
  }
  const groupId = uploader.role === "leader" ? uploader.groupId : input.groupId;
  const challenge = isChallenge
    ? await challengeTarget(String(input.challengeId ?? ""), String(groupId ?? ""))
    : null;
  if (isChallenge && !challenge) return { ok: false, error: "Pick a small group and a challenge." };
  const folder = challenge ? challenge.folder : normalizeFolder(String(input.folder ?? ""));
  if (!folder) return { ok: false, error: "Pick a folder (letters, numbers and dashes, separated by /)." };
  const contentType = String(input.contentType ?? "");
  if (!ALLOWED_TYPES[contentType]) return { ok: false, error: "Only JPEG, PNG, WebP, GIF or HEIC images." };
  const size = Number(input.size);
  if (!Number.isInteger(size) || size <= 0) return { ok: false, error: "The file is empty." };
  if (size > MAX_BYTES) return { ok: false, error: `Files must be under ${MAX_BYTES / 1024 / 1024}MB.` };
  const filename = String(input.filename ?? "").slice(0, MAX_NAME) || "photo";

  const { id, uploadUrl } = await createPendingPhoto({
    folder,
    originalName: filename,
    contentType,
    size,
    uploader,
    challenge: challenge && { challengeId: challenge.challengeId, groupId: challenge.groupId },
  });
  return { ok: true, id, uploadUrl };
}

export async function finishPhotoUpload(id: string): Promise<{ ok: boolean }> {
  await requireUploader();
  if (typeof id !== "string" || !UUID.test(id)) return { ok: false };
  const key = await pendingPhotoKey(id);
  if (!key) return { ok: false };
  const stored = await headObject(key);
  if (!stored) return { ok: false };
  await markPhotoReady(id, stored.size);
  return { ok: true };
}

export async function deletePhotoAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !UUID.test(id)) return;
  await deletePhoto(id);
  refresh();
}

/** Admin: tag a photo as a group's challenge entry, or untag it when no challenge is picked. */
export async function tagPhotoAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const challengeId = String(formData.get("challengeId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");
  if (typeof id !== "string" || !UUID.test(id)) return;
  if (!challengeId) {
    await tagPhoto(id, null);
    refresh();
    return;
  }
  const target = await challengeTarget(challengeId, groupId);
  if (!target) return;
  await tagPhoto(id, target);
  // Show the photo in its new folder
  redirect(`/admin/photos?folder=${encodeURIComponent(target.folder)}`);
}
