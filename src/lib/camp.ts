import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import {
  challengeFolder,
  computeStandings,
  DEFAULT_VERSE_POINTS,
  DEFAULT_WEIGHTS,
  type ChallengeInput,
  type GroupInput,
  type Standing,
  type VerseInput,
  type VersePointsInput,
  type Weights,
} from "./camp-rules";

// Small groups, verse memorization, challenges, activities and the weighted
// team standings. Pure rules (parsing, scoring) live in camp-rules.ts.

export type MemberView = { id: string; name: string; verses: number };
export type GroupView = { id: string; name: string; leader: string | null; members: MemberView[] };
export type ChallengeView = { id: string; title: string; description: string | null; points: number };
export type ActivityView = { id: string; name: string; scores: Record<string, number> };
export type RecentVerse = { id: string; reference: string; member: string; group: string; createdAt: string };

/** Result of importing JSON: "confirm" means records would be lost and the admin must agree first. */
export type SyncResult = { status: "success" | "confirm"; message: string };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// ---------- Small groups and members ----------

export async function listGroups(): Promise<GroupView[]> {
  const [groups, members] = await Promise.all([
    db()`SELECT id, name, leader FROM small_groups ORDER BY position, name`,
    db()`
      SELECT m.id, m.group_id, m.name, count(v.id)::int AS verses
      FROM group_members m
      LEFT JOIN verse_memorizations v ON v.member_id = m.id
      GROUP BY m.id
      ORDER BY m.position, m.name
    `,
  ]);
  const byGroup = new Map<string, MemberView[]>();
  for (const m of members) {
    const list = byGroup.get(m.group_id) ?? [];
    list.push({ id: m.id, name: m.name, verses: m.verses });
    byGroup.set(m.group_id, list);
  }
  return groups.map((g) => ({ id: g.id, name: g.name, leader: g.leader, members: byGroup.get(g.id) ?? [] }));
}

/** Just ids and names, e.g. for the leader sign-in form. */
export async function listGroupOptions(): Promise<{ id: string; name: string }[]> {
  const rows = await db()`SELECT id, name FROM small_groups ORDER BY position, name`;
  return rows.map((r) => ({ id: r.id, name: r.name }));
}

/**
 * Makes the groups match the imported JSON. Members keep their id (and their
 * verses) when their name stays in the same group, or moves to exactly one
 * other group. Groups and members missing from the JSON are removed.
 */
export async function syncGroups(groups: GroupInput[], confirmed: boolean): Promise<SyncResult> {
  const sql = db();
  const oldMembers = await sql`
    SELECT m.id, m.group_id, m.name, count(v.id)::int AS verses
    FROM group_members m
    LEFT JOIN verse_memorizations v ON v.member_id = m.id
    GROUP BY m.id
  `;

  const keyOf = (groupId: string, name: string) => `${groupId}\n${name.toLowerCase()}`;
  const unmatched = new Map<string, (typeof oldMembers)[number]>(oldMembers.map((m) => [m.id, m]));
  const bySameGroup = new Map(oldMembers.map((m) => [keyOf(m.group_id, m.name), m]));

  type Row = { id: string; groupId: string; name: string; position: number };
  const kept: Row[] = [];
  const pending: Omit<Row, "id">[] = [];

  // Pass 1: the same name in the same group
  for (const g of groups) {
    g.members.forEach((name, position) => {
      const match = bySameGroup.get(keyOf(g.id, name));
      if (match && unmatched.has(match.id)) {
        unmatched.delete(match.id);
        kept.push({ id: match.id, groupId: g.id, name, position });
      } else {
        pending.push({ groupId: g.id, name, position });
      }
    });
  }

  // Pass 2: a member who moved to another group (only when the name is unambiguous)
  const byName = new Map<string, (typeof oldMembers)[number][]>();
  for (const m of unmatched.values()) {
    const key = m.name.toLowerCase();
    byName.set(key, [...(byName.get(key) ?? []), m]);
  }
  const added: Row[] = [];
  let moved = 0;
  for (const p of pending) {
    const candidates = (byName.get(p.name.toLowerCase()) ?? []).filter((m) => unmatched.has(m.id));
    if (candidates.length === 1) {
      unmatched.delete(candidates[0].id);
      kept.push({ id: candidates[0].id, ...p });
      moved++;
    } else {
      added.push({ id: randomUUID(), ...p });
    }
  }

  const groupIds = groups.map((g) => g.id);
  const removedMembers = [...unmatched.values()];
  const lostVerses = removedMembers.reduce((sum, m) => sum + m.verses, 0);

  if (!confirmed) {
    const [[activityRows], [photoRows], [groupRows]] = await Promise.all([
      sql`SELECT count(*)::int AS n FROM activity_scores WHERE NOT (group_id = ANY(${groupIds}::text[]))`,
      sql`SELECT count(*)::int AS n FROM photos WHERE group_id IS NOT NULL AND NOT (group_id = ANY(${groupIds}::text[]))`,
      sql`SELECT count(*)::int AS n FROM small_groups WHERE NOT (id = ANY(${groupIds}::text[]))`,
    ]);
    const losses = [
      lostVerses > 0 && `${plural(lostVerses, "memorized verse")} of ${plural(removedMembers.length, "removed member")}`,
      activityRows.n > 0 && `${plural(activityRows.n, "activity score")} of ${plural(groupRows.n, "removed group")}`,
      photoRows.n > 0 && `the challenge credit for ${plural(photoRows.n, "photo")} (the photos stay)`,
    ].filter(Boolean);
    if (losses.length > 0) {
      return { status: "confirm", message: `This deletes ${losses.join("; ")}. Tick the box to go ahead.` };
    }
  }

  const all = [...kept, ...added];
  await sql.transaction([
    sql`
      INSERT INTO small_groups (id, name, leader, position)
      SELECT id, name, NULLIF(leader, ''), position
      FROM unnest(${groupIds}::text[], ${groups.map((g) => g.name)}::text[],
                  ${groups.map((g) => g.leader ?? "")}::text[], ${groups.map((_, i) => i)}::int[])
           AS t(id, name, leader, position)
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, leader = EXCLUDED.leader, position = EXCLUDED.position
    `,
    sql`
      UPDATE group_members m SET group_id = t.group_id, name = t.name, position = t.position
      FROM unnest(${kept.map((r) => r.id)}::uuid[], ${kept.map((r) => r.groupId)}::text[],
                  ${kept.map((r) => r.name)}::text[], ${kept.map((r) => r.position)}::int[])
           AS t(id, group_id, name, position)
      WHERE m.id = t.id
    `,
    sql`
      INSERT INTO group_members (id, group_id, name, position)
      SELECT * FROM unnest(${added.map((r) => r.id)}::uuid[], ${added.map((r) => r.groupId)}::text[],
                           ${added.map((r) => r.name)}::text[], ${added.map((r) => r.position)}::int[])
    `,
    sql`DELETE FROM group_members WHERE NOT (id = ANY(${all.map((r) => r.id)}::uuid[]))`,
    sql`UPDATE photos SET group_id = NULL WHERE group_id IS NOT NULL AND NOT (group_id = ANY(${groupIds}::text[]))`,
    sql`DELETE FROM small_groups WHERE NOT (id = ANY(${groupIds}::text[]))`,
  ]);

  const changes = [
    added.length > 0 && `${added.length} added`,
    moved > 0 && `${moved} moved`,
    removedMembers.length > 0 && `${removedMembers.length} removed`,
  ].filter(Boolean);
  return {
    status: "success",
    message: `Saved ${plural(groups.length, "group")} and ${plural(all.length, "member")}${
      changes.length > 0 ? ` (${changes.join(", ")})` : ""
    }.`,
  };
}

// ---------- Verse memorization ----------

/** Records the verse for each member; members who already have it are skipped. */
export async function addVerses(reference: string, memberIds: string[]): Promise<number> {
  const rows = await db()`
    INSERT INTO verse_memorizations (member_id, reference)
    SELECT id, ${reference} FROM group_members WHERE id = ANY(${memberIds}::uuid[])
    ON CONFLICT DO NOTHING
    RETURNING id
  `;
  return rows.length;
}

/**
 * Adds verses from an imported JSON. Groups match by name or id, members by name
 * within the group (case ignored). Nothing is saved if any name doesn't match.
 * Verses a member already has are skipped, so the same file can be imported twice.
 */
export async function importVerses(entries: VerseInput[]): Promise<{ ok: true; added: number; total: number } | { ok: false; error: string }> {
  const members = await db()`
    SELECT m.id, m.name, g.id AS group_id, g.name AS group_name
    FROM group_members m JOIN small_groups g ON g.id = m.group_id
  `;
  const key = (group: string, member: string) => `${group.toLowerCase()}\n${member.toLowerCase()}`;
  const lookup = new Map<string, string>();
  for (const m of members) {
    lookup.set(key(m.group_id, m.name), m.id);
    lookup.set(key(m.group_name, m.name), m.id);
  }

  const memberIds: string[] = [];
  const references: string[] = [];
  const unknown: string[] = [];
  for (const e of entries) {
    const id = lookup.get(key(e.group, e.member));
    if (!id) {
      unknown.push(`${e.member} (${e.group})`);
      continue;
    }
    for (const v of e.verses) {
      memberIds.push(id);
      references.push(v);
    }
  }
  if (unknown.length > 0) {
    const shown = unknown.slice(0, 5).join(", ");
    return {
      ok: false,
      error: `No member matches ${shown}${unknown.length > 5 ? ` and ${unknown.length - 5} more` : ""}. Check the names against the groups below. Nothing was saved.`,
    };
  }

  const rows = await db()`
    INSERT INTO verse_memorizations (member_id, reference)
    SELECT * FROM unnest(${memberIds}::uuid[], ${references}::text[])
    ON CONFLICT DO NOTHING
    RETURNING id
  `;
  return { ok: true, added: rows.length, total: references.length };
}

export type VersePointsView = { reference: string; points: number; memorized: number };

/** The uploaded verse list, with how many members have memorized each verse. */
export async function listVersePoints(): Promise<VersePointsView[]> {
  const rows = await db()`
    SELECT p.reference, p.points,
      (SELECT count(*) FROM verse_memorizations v WHERE lower(v.reference) = lower(p.reference))::int AS memorized
    FROM verse_points p
    ORDER BY p.position, p.reference
  `;
  return rows.map((r) => ({ reference: r.reference, points: r.points, memorized: r.memorized }));
}

/** Replaces the verse list. Memorized verses are kept; their points follow the new list. */
export async function syncVersePoints(items: VersePointsInput[]) {
  const sql = db();
  await sql.transaction([
    sql`DELETE FROM verse_points`,
    sql`
      INSERT INTO verse_points (reference, points, position)
      SELECT * FROM unnest(${items.map((v) => v.reference)}::text[], ${items.map((v) => v.points)}::int[],
                           ${items.map((_, i) => i)}::int[])
    `,
  ]);
}

export async function removeVerse(id: string) {
  await db()`DELETE FROM verse_memorizations WHERE id = ${id}`;
}

export async function recentVerses(limit = 30): Promise<RecentVerse[]> {
  const rows = await db()`
    SELECT v.id, v.reference, v.created_at, m.name AS member, g.name AS group_name
    FROM verse_memorizations v
    JOIN group_members m ON m.id = v.member_id
    JOIN small_groups g ON g.id = m.group_id
    ORDER BY v.created_at DESC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    member: r.member,
    group: r.group_name,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

/** Verses already entered, most common first, to suggest while typing. */
export async function knownVerses(): Promise<string[]> {
  const rows = await db()`
    SELECT min(reference) AS reference FROM verse_memorizations
    GROUP BY lower(reference)
    ORDER BY count(*) DESC, min(reference)
    LIMIT 200
  `;
  return rows.map((r) => r.reference);
}

// ---------- Challenges ----------

export async function listChallenges(): Promise<ChallengeView[]> {
  const rows = await db()`SELECT id, title, description, points FROM challenges ORDER BY position, title`;
  return rows.map((r) => ({ id: r.id, title: r.title, description: r.description, points: r.points }));
}

/** Photo counts per challenge and group: completions[challengeId][groupId]. */
export async function challengeCompletions(): Promise<Record<string, Record<string, number>>> {
  const rows = await db()`
    SELECT challenge_id, group_id, count(*)::int AS n FROM photos
    WHERE status = 'ready' AND challenge_id IS NOT NULL AND group_id IS NOT NULL
    GROUP BY challenge_id, group_id
  `;
  const result: Record<string, Record<string, number>> = {};
  for (const r of rows) (result[r.challenge_id] ??= {})[r.group_id] = r.n;
  return result;
}

/** Makes the challenges match the imported JSON. Photos of removed challenges are kept but unlinked. */
export async function syncChallenges(challenges: ChallengeInput[], confirmed: boolean): Promise<SyncResult> {
  const sql = db();
  const ids = challenges.map((c) => c.id);
  const [[existing], [linked]] = await Promise.all([
    sql`SELECT count(*)::int AS n FROM challenges WHERE NOT (id = ANY(${ids}::text[]))`,
    sql`SELECT count(*)::int AS n FROM photos WHERE challenge_id IS NOT NULL AND NOT (challenge_id = ANY(${ids}::text[]))`,
  ]);
  if (!confirmed && linked.n > 0) {
    return {
      status: "confirm",
      message: `${plural(existing.n, "challenge")} not in this file ${existing.n === 1 ? "has" : "have"} ${plural(
        linked.n,
        "photo",
      )}. The photos are kept, but stop counting for points. Tick the box to go ahead.`,
    };
  }

  await sql.transaction([
    sql`
      INSERT INTO challenges (id, title, description, points, position)
      SELECT id, title, NULLIF(description, ''), points, position
      FROM unnest(${ids}::text[], ${challenges.map((c) => c.title)}::text[],
                  ${challenges.map((c) => c.description ?? "")}::text[],
                  ${challenges.map((c) => c.points)}::int[], ${challenges.map((_, i) => i)}::int[])
           AS t(id, title, description, points, position)
      ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description,
                                     points = EXCLUDED.points, position = EXCLUDED.position
    `,
    sql`UPDATE photos SET challenge_id = NULL WHERE challenge_id IS NOT NULL AND NOT (challenge_id = ANY(${ids}::text[]))`,
    sql`DELETE FROM challenges WHERE NOT (id = ANY(${ids}::text[]))`,
  ]);
  return {
    status: "success",
    message: `Saved ${plural(challenges.length, "challenge")}${existing.n > 0 ? ` (${existing.n} removed)` : ""}.`,
  };
}

/** Checks the group and challenge exist, and returns the folder their photos go in. */
export async function challengeTarget(
  challengeId: string,
  groupId: string,
): Promise<{ challengeId: string; groupId: string; folder: string } | null> {
  if (!challengeId || !groupId) return null;
  const rows = await db()`
    SELECT c.id AS challenge_id, g.id AS group_id FROM challenges c, small_groups g
    WHERE c.id = ${challengeId} AND g.id = ${groupId}
  `;
  if (rows.length === 0) return null;
  return { challengeId, groupId, folder: challengeFolder(challengeId, groupId) };
}

// ---------- Activities ----------

export async function listActivities(): Promise<ActivityView[]> {
  const [activities, scores] = await Promise.all([
    db()`SELECT id, name FROM activities ORDER BY created_at`,
    db()`SELECT activity_id, group_id, points FROM activity_scores`,
  ]);
  return activities.map((a) => ({
    id: a.id,
    name: a.name,
    scores: Object.fromEntries(scores.filter((s) => s.activity_id === a.id).map((s) => [s.group_id, s.points])),
  }));
}

/** Creates (id null) or replaces an activity and its points per group. */
export async function saveActivity(id: string | null, name: string, scores: { groupId: string; points: number }[]) {
  const sql = db();
  const activityId = id ?? randomUUID();
  await sql.transaction([
    sql`
      INSERT INTO activities (id, name) VALUES (${activityId}, ${name})
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
    `,
    sql`DELETE FROM activity_scores WHERE activity_id = ${activityId}`,
    sql`
      INSERT INTO activity_scores (activity_id, group_id, points)
      SELECT ${activityId}, t.group_id, t.points
      FROM unnest(${scores.map((s) => s.groupId)}::text[], ${scores.map((s) => s.points)}::int[]) AS t(group_id, points)
      JOIN small_groups g ON g.id = t.group_id
    `,
  ]);
}

export async function deleteActivity(id: string) {
  await db()`DELETE FROM activities WHERE id = ${id}`;
}

// ---------- Weights and standings ----------

export async function getWeights(): Promise<Weights> {
  const rows = await db()`SELECT verses, activities, challenges FROM score_weights WHERE id = 1`;
  if (rows.length === 0) return DEFAULT_WEIGHTS;
  return { verses: rows[0].verses, activities: rows[0].activities, challenges: rows[0].challenges };
}

export async function setWeights(w: Weights) {
  await db()`
    INSERT INTO score_weights (id, verses, activities, challenges)
    VALUES (1, ${w.verses}, ${w.activities}, ${w.challenges})
    ON CONFLICT (id) DO UPDATE SET verses = EXCLUDED.verses, activities = EXCLUDED.activities,
                                   challenges = EXCLUDED.challenges
  `;
}

export async function loadStandings(): Promise<{ standings: Standing[]; weights: Weights }> {
  const [rows, weights] = await Promise.all([
    db()`
      SELECT g.id, g.name,
        (SELECT count(*) FROM group_members m WHERE m.group_id = g.id)::int AS members,
        (SELECT count(*) FROM verse_memorizations v JOIN group_members m ON m.id = v.member_id
          WHERE m.group_id = g.id)::int AS verses,
        (SELECT coalesce(sum(coalesce(p.points, ${DEFAULT_VERSE_POINTS})), 0)
          FROM verse_memorizations v
          JOIN group_members m ON m.id = v.member_id
          LEFT JOIN verse_points p ON lower(p.reference) = lower(v.reference)
          WHERE m.group_id = g.id)::int AS verse_points,
        (SELECT coalesce(sum(points), 0) FROM activity_scores a WHERE a.group_id = g.id)::int AS activity_points,
        (SELECT coalesce(sum(c.points), 0) FROM challenges c WHERE EXISTS (
          SELECT 1 FROM photos p WHERE p.challenge_id = c.id AND p.group_id = g.id AND p.status = 'ready'
        ))::int AS challenge_points,
        (SELECT count(*) FROM challenges c WHERE EXISTS (
          SELECT 1 FROM photos p WHERE p.challenge_id = c.id AND p.group_id = g.id AND p.status = 'ready'
        ))::int AS challenges_done
      FROM small_groups g
    `,
    getWeights(),
  ]);
  const totals = rows.map((r) => ({
    id: r.id,
    name: r.name,
    members: r.members,
    verses: r.verses,
    versePoints: r.verse_points,
    activityPoints: r.activity_points,
    challengePoints: r.challenge_points,
    challengesDone: r.challenges_done,
  }));
  return { standings: computeStandings(totals, weights), weights };
}
