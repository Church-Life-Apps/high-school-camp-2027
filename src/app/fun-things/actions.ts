"use server";

import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { sealData, unsealData } from "iron-session";
import { leaderboardEnabled, requireEnv } from "../../lib/env";
import { addScore, qualifies, recentSubmissionCount } from "../../lib/leaderboard";
import { checkName } from "./game/names";
import { scoreIsPlausible } from "./game/validate";

type Run = { runId?: string; startedAt?: number };

const RUN_TTL_SECONDS = 6 * 60 * 60;
const MAX_SUBMISSIONS_PER_10_MIN = 5;

/**
 * Called when a game starts. Returns a signed token with the start time, so the
 * server can check later that the score fits the time actually played.
 */
export async function startRun(): Promise<string | null> {
  if (!leaderboardEnabled()) return null;
  return sealData({ runId: randomUUID(), startedAt: Date.now() } satisfies Run, {
    password: requireEnv("SESSION_SECRET"),
    ttl: RUN_TTL_SECONDS,
  });
}

export type SubmitResult = { ok: true; rank: number } | { ok: false; error: string };

export async function submitScore(input: {
  token: string;
  name: string;
  score: number;
  lines: number;
  level: number;
}): Promise<SubmitResult> {
  if (!leaderboardEnabled()) return { ok: false, error: "The leaderboard isn't open yet." };

  const checked = checkName(input.name);
  if ("error" in checked) return { ok: false, error: checked.error };

  let run: Run = {};
  try {
    // Returns {} for tampered or expired tokens
    run = await unsealData<Run>(String(input.token), {
      password: requireEnv("SESSION_SECRET"),
      ttl: RUN_TTL_SECONDS,
    });
  } catch {
    run = {};
  }
  if (!run.runId || typeof run.startedAt !== "number") {
    return { ok: false, error: "This game couldn't be verified. Play another round to submit a score." };
  }

  const claim = {
    score: Number(input.score),
    lines: Number(input.lines),
    level: Number(input.level),
    elapsedMs: Date.now() - run.startedAt,
  };
  if (!scoreIsPlausible(claim)) {
    return { ok: false, error: "That score doesn't add up, so it wasn't saved." };
  }

  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = createHash("sha256").update(`${requireEnv("SESSION_SECRET")}:${ip}`).digest("hex");
    if ((await recentSubmissionCount(ipHash)) >= MAX_SUBMISSIONS_PER_10_MIN) {
      return { ok: false, error: "Too many scores at once. Try again in a few minutes." };
    }

    if (!(await qualifies(claim.score))) {
      return { ok: false, error: "So close! Someone just beat that score. Try again!" };
    }

    const rank = await addScore({ ...claim, name: checked.name, runId: run.runId, ipHash });
    if (rank === null) return { ok: false, error: "This game's score was already saved." };
    return { ok: true, rank };
  } catch (error) {
    console.error("score submit failed:", error);
    return { ok: false, error: "Couldn't save your score right now. Please try again." };
  }
}
