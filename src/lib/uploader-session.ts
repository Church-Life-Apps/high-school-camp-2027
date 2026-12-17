import "server-only";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import { isAdmin, secretMatches } from "./admin-session";
import { requireEnv, requirePhotoEnv } from "./env";
import type { Uploader } from "./photos";

// Small group leaders share one password (LEADER_PASSWORD) and sign in at /upload,
// choosing their small group. Their challenge photos always count for that group.
// The cookie is limited to /upload, the same way the admin cookie is limited to /admin.

type LeaderSession = { isLeader?: boolean; name?: string; groupId?: string };

const EIGHT_HOURS = 60 * 60 * 8;
export const MAX_LEADER_NAME = 60;

async function session() {
  return getIronSession<LeaderSession>(await cookies(), {
    password: requireEnv("SESSION_SECRET"),
    cookieName: "hsc_leader",
    ttl: EIGHT_HOURS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/upload",
    },
  });
}

export async function currentLeader(): Promise<{ name: string; groupId: string | null } | null> {
  const s = await session();
  return s.isLeader === true ? { name: s.name ?? "", groupId: s.groupId ?? null } : null;
}

export function leaderPasswordMatches(input: string) {
  return secretMatches(input, requirePhotoEnv("LEADER_PASSWORD"));
}

export async function startLeaderSession(name: string, groupId: string | null) {
  const s = await session();
  s.isLeader = true;
  s.name = name.slice(0, MAX_LEADER_NAME);
  s.groupId = groupId ?? undefined;
  await s.save();
}

export async function endLeaderSession() {
  (await session()).destroy();
}

/**
 * Who is uploading: the admin or a signed-in leader. Throws otherwise.
 * Call at the top of every upload action: server actions are reachable by direct POST.
 */
export async function requireUploader(): Promise<Uploader> {
  if (await isAdmin()) return { role: "admin", name: null, groupId: null };
  const leader = await currentLeader();
  if (leader) return { role: "leader", name: leader.name || null, groupId: leader.groupId };
  throw new Error("Unauthorized");
}
