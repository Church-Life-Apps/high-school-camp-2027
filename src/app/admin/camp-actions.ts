"use server";

import "server-only";
import { refresh } from "next/cache";
import { requireAdmin } from "../../lib/admin-session";
import {
  addVerses,
  deleteActivity,
  importVerses,
  syncVersePoints,
  removeVerse,
  saveActivity,
  setWeights,
  syncChallenges,
  syncGroups,
} from "../../lib/camp";
import {
  CATEGORIES,
  cleanText,
  LIMITS,
  normalizeVerse,
  parseChallenges,
  parseGroups,
  parsePoints,
  parseVersePoints,
  parseVerses,
  type Weights,
} from "../../lib/camp-rules";

// Every action re-checks the session: server actions are reachable by direct POST.

export type FormState = { status: "idle" | "success" | "error" | "confirm"; message: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function failed(error: unknown, what: string): FormState {
  console.error(`${what} failed:`, error);
  return { status: "error", message: `${what} failed: ${(error as Error).message}` };
}

export async function importGroupsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseGroups(String(formData.get("json") ?? ""));
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    const result = await syncGroups(parsed.items, formData.get("confirm") === "yes");
    if (result.status === "success") refresh();
    return result;
  } catch (error) {
    return failed(error, "Import");
  }
}

export async function importChallengesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseChallenges(String(formData.get("json") ?? ""));
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    const result = await syncChallenges(parsed.items, formData.get("confirm") === "yes");
    if (result.status === "success") refresh();
    return result;
  } catch (error) {
    return failed(error, "Import");
  }
}

export async function addVersesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const reference = normalizeVerse(String(formData.get("reference") ?? ""));
  if (!reference) return { status: "error", message: `Enter the verse, like John 3:16 (up to ${LIMITS.verse} characters).` };
  const memberIds = formData.getAll("member").filter((v): v is string => typeof v === "string" && UUID.test(v));
  if (memberIds.length === 0) return { status: "error", message: "Tick at least one member." };

  try {
    const added = await addVerses(reference, memberIds);
    refresh();
    const skipped = memberIds.length - added;
    return {
      status: "success",
      message: `Recorded ${reference} for ${added} member${added === 1 ? "" : "s"}${
        skipped > 0 ? ` (${skipped} already had it)` : ""
      }.`,
    };
  } catch (error) {
    return failed(error, "Saving");
  }
}

export async function importVersesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVerses(String(formData.get("json") ?? ""));
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    const result = await importVerses(parsed.items);
    if (!result.ok) return { status: "error", message: result.error };
    refresh();
    const skipped = result.total - result.added;
    return {
      status: "success",
      message: `Added ${result.added} verse${result.added === 1 ? "" : "s"}${skipped > 0 ? ` (${skipped} already recorded)` : ""}.`,
    };
  } catch (error) {
    return failed(error, "Import");
  }
}

export async function importVersePointsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVersePoints(String(formData.get("json") ?? ""));
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    await syncVersePoints(parsed.items);
    refresh();
    return { status: "success", message: `Saved ${parsed.items.length} verse${parsed.items.length === 1 ? "" : "s"} with points.` };
  } catch (error) {
    return failed(error, "Import");
  }
}

export async function removeVerseAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !UUID.test(id)) return;
  await removeVerse(id);
  refresh();
}

export async function saveWeightsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  // Percentages: whole numbers from 0 to 100 that add up to 100
  const weights = {} as Weights;
  for (const c of CATEGORIES) {
    const value = parsePoints(String(formData.get(c) ?? ""), 100);
    if (value === null || value === "invalid") {
      return { status: "error", message: "Each percentage must be a whole number from 0 to 100." };
    }
    weights[c] = value;
  }
  const total = CATEGORIES.reduce((sum, c) => sum + weights[c], 0);
  if (total !== 100) return { status: "error", message: `The percentages add up to ${total}%. They must add up to 100%.` };
  try {
    await setWeights(weights);
    refresh();
    return { status: "success", message: "Percentages saved. The leaderboard uses them now." };
  } catch (error) {
    return failed(error, "Saving");
  }
}

export async function saveActivityAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && UUID.test(idRaw) ? idRaw : null;
  const name = cleanText(formData.get("name"));
  if (!name) return { status: "error", message: "Give the activity a name." };
  if (name.length > LIMITS.name) return { status: "error", message: "That name is too long." };

  const scores: { groupId: string; points: number }[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("points:") || typeof value !== "string") continue;
    const points = parsePoints(value);
    if (points === "invalid") {
      return { status: "error", message: `Points must be whole numbers from 0 to ${LIMITS.points}.` };
    }
    if (points !== null) scores.push({ groupId: key.slice("points:".length), points });
  }

  try {
    await saveActivity(id, name, scores);
    refresh();
    return { status: "success", message: `Saved ${name}.` };
  } catch (error) {
    return failed(error, "Saving");
  }
}

export async function deleteActivityAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !UUID.test(id)) return;
  await deleteActivity(id);
  refresh();
}
