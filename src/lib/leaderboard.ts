import "server-only";
import { db } from "./db";
import { LEADERBOARD_SIZE, type LeaderboardEntry } from "../app/fun-things/leaderboard-types";

export type AdminScore = LeaderboardEntry & { id: string };

const toIso = (value: unknown) => new Date(value as string | Date).toISOString();

export async function topScores(limit = LEADERBOARD_SIZE): Promise<LeaderboardEntry[]> {
  const rows = await db()`
    SELECT name, score, lines, level, created_at
    FROM scores
    ORDER BY score DESC, created_at ASC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({ name: r.name, score: r.score, lines: r.lines, level: r.level, date: toIso(r.created_at) }));
}

export async function adminScores(limit = 50): Promise<AdminScore[]> {
  const rows = await db()`
    SELECT id, name, score, lines, level, created_at
    FROM scores
    ORDER BY score DESC, created_at ASC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    score: r.score,
    lines: r.lines,
    level: r.level,
    date: toIso(r.created_at),
  }));
}

/** True if the score beats the current 10th place (or the board isn't full yet). */
export async function qualifies(score: number) {
  const rows = await db()`
    SELECT score FROM scores
    ORDER BY score DESC, created_at ASC
    OFFSET ${LEADERBOARD_SIZE - 1} LIMIT 1
  `;
  return rows.length === 0 || score > rows[0].score;
}

export async function recentSubmissionCount(ipHash: string) {
  const rows = await db()`
    SELECT count(*)::int AS n FROM scores
    WHERE ip_hash = ${ipHash} AND created_at > now() - interval '10 minutes'
  `;
  return rows[0].n as number;
}

/** Returns the new rank (1 = top), or null if this game was already submitted. */
export async function addScore(entry: {
  name: string;
  score: number;
  lines: number;
  level: number;
  runId: string;
  ipHash: string;
}): Promise<number | null> {
  const inserted = await db()`
    INSERT INTO scores (name, score, lines, level, run_id, ip_hash)
    VALUES (${entry.name}, ${entry.score}, ${entry.lines}, ${entry.level}, ${entry.runId}, ${entry.ipHash})
    ON CONFLICT (run_id) DO NOTHING
    RETURNING id
  `;
  if (inserted.length === 0) return null;
  const higher = await db()`SELECT count(*)::int AS n FROM scores WHERE score > ${entry.score}`;
  return (higher[0].n as number) + 1;
}

export async function removeScore(id: string) {
  await db()`DELETE FROM scores WHERE id = ${id}`;
}
