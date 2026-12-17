"use server";

import "server-only";
import { redirect } from "next/navigation";
import { listGroupOptions } from "../../lib/camp";
import { endLeaderSession, leaderPasswordMatches, MAX_LEADER_NAME, startLeaderSession } from "../../lib/uploader-session";

export type LeaderLoginState = { error?: string };

export async function leaderLogin(_prev: LeaderLoginState, formData: FormData): Promise<LeaderLoginState> {
  const name = String(formData.get("name") ?? "").trim();
  const password = formData.get("password");
  const groupId = String(formData.get("group") ?? "");
  if (!name) return { error: "Add your name, so we know who uploaded what." };
  if (name.length > MAX_LEADER_NAME) return { error: "That name is too long." };
  if (typeof password !== "string" || !leaderPasswordMatches(password)) {
    // Slow down password guessing
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "Wrong password." };
  }
  // Once small groups are imported, every leader signs in for one. ([] if the tables don't exist yet.)
  const groups = await listGroupOptions().catch(() => []);
  if (groups.length > 0 && !groups.some((g) => g.id === groupId)) return { error: "Choose your small group." };
  await startLeaderSession(name, groups.length > 0 ? groupId : null);
  redirect("/upload");
}

export async function leaderLogout() {
  await endLeaderSession();
  redirect("/upload");
}
