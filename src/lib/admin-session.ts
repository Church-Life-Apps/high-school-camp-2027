import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import { requireEnv } from "./env";

type AdminSession = { isAdmin?: boolean };

const EIGHT_HOURS = 60 * 60 * 8;

async function session() {
  return getIronSession<AdminSession>(await cookies(), {
    password: requireEnv("SESSION_SECRET"),
    cookieName: "hsc_admin",
    ttl: EIGHT_HOURS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/admin",
    },
  });
}

export async function isAdmin() {
  return (await session()).isAdmin === true;
}

/** Call at the top of every admin action and route: server actions are reachable by direct POST. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}

/** Constant-time comparison (hashing first makes both sides the same length). */
export function secretMatches(input: string, secret: string) {
  const expected = createHash("sha256").update(secret).digest();
  const given = createHash("sha256").update(input).digest();
  return timingSafeEqual(expected, given);
}

export function passwordMatches(input: string) {
  return secretMatches(input, requireEnv("ADMIN_PASSWORD"));
}

export async function startAdminSession() {
  const s = await session();
  s.isAdmin = true;
  await s.save();
}

export async function endAdminSession() {
  (await session()).destroy();
}
