"use server";

import "server-only";
import { redirect } from "next/navigation";
import { endLeaderSession, leaderPasswordMatches, MAX_LEADER_NAME, startLeaderSession } from "../../lib/uploader-session";

export type LeaderLoginState = { error?: string };

export async function leaderLogin(_prev: LeaderLoginState, formData: FormData): Promise<LeaderLoginState> {
  const name = String(formData.get("name") ?? "").trim();
  const password = formData.get("password");
  if (!name) return { error: "Add your name, so we know who uploaded what." };
  if (name.length > MAX_LEADER_NAME) return { error: "That name is too long." };
  if (typeof password !== "string" || !leaderPasswordMatches(password)) {
    // Slow down password guessing
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "Wrong password." };
  }
  await startLeaderSession(name);
  redirect("/upload");
}

export async function leaderLogout() {
  await endLeaderSession();
  redirect("/upload");
}
