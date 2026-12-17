// Rules for small groups, challenges and team scores.
// No server-only import: the admin forms and the live leaderboard use these too.

export const LIMITS = {
  groups: 100,
  membersPerGroup: 80,
  challenges: 300,
  name: 100,
  description: 1000,
  verse: 80,
  points: 100_000,
  jsonChars: 500_000,
} as const;

export type GroupInput = { id: string; name: string; leader: string | null; members: string[] };
export type ChallengeInput = { id: string; title: string; description: string | null; points: number };
export type ParseResult<T> = { ok: true; items: T[] } | { ok: false; error: string };

export const CATEGORIES = ["verses", "activities", "challenges"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Weights = Record<Category, number>;

export const CATEGORY_LABELS: Record<Category, string> = {
  verses: "Verses",
  activities: "Activities",
  challenges: "SG challenges",
};

export const DEFAULT_WEIGHTS: Weights = { verses: 1, activities: 1, challenges: 1 };

/** Raw totals for one group, as counted in the database. */
export type GroupTotals = {
  id: string;
  name: string;
  members: number;
  /** Verses memorized (count) and the points they're worth. */
  verses: number;
  versePoints: number;
  activityPoints: number;
  challengePoints: number;
  challengesDone: number;
};

export type Standing = GroupTotals & {
  rank: number;
  /** Raw points per category. */
  points: Record<Category, number>;
  /** Each category's points times its weight share: these add up to the total. */
  weighted: Record<Category, number>;
  total: number;
};

/** Points a memorized verse earns when it isn't in the uploaded verse list. */
export const DEFAULT_VERSE_POINTS = 1;

/** "Mighty Eagles!" → "mighty-eagles". Safe to use as one folder segment in photo storage. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Trims and collapses spaces; anything that isn't a string becomes "". */
export function cleanText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

/** A verse reference like "John 3:16", or null if empty or too long. */
export function normalizeVerse(input: string): string | null {
  const verse = cleanText(input);
  return verse && verse.length <= LIMITS.verse ? verse : null;
}

/** Folder that photos for one group's attempt at one challenge are stored in. */
export function challengeFolder(challengeId: string, groupId: string) {
  return `challenges/${challengeId}/${groupId}`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function readJson(text: string): { ok: true; data: unknown } | { ok: false; error: string } {
  if (!text.trim()) return { ok: false, error: "Paste some JSON or choose a .json file." };
  if (text.length > LIMITS.jsonChars) return { ok: false, error: "That file is too large." };
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: `That isn't valid JSON: ${(error as Error).message}` };
  }
}

/** Picks the id: an explicit "id" if given, else one made from the name. */
function makeId(explicit: unknown, name: string, fallback: string): string {
  const fromId = typeof explicit === "string" || typeof explicit === "number" ? slugify(String(explicit)) : "";
  return fromId || slugify(name) || fallback;
}

/**
 * Small groups and their members. Accepts any of:
 *   [{ "name": "Eagles", "leader": "Sam", "members": ["Ana", "Ben"] }]
 *   { "groups": [ ...same... ] }
 *   { "Eagles": ["Ana", "Ben"], "Hawks": { "leader": "Jo", "members": [...] } }
 * Members can be strings or { "name": "..." }.
 */
export function parseGroups(text: string): ParseResult<GroupInput> {
  const json = readJson(text);
  if (!json.ok) return json;
  const data = json.data;

  let list: unknown[];
  if (Array.isArray(data)) {
    list = data;
  } else if (isObject(data) && Array.isArray(data.groups ?? data.smallGroups ?? data.small_groups)) {
    list = (data.groups ?? data.smallGroups ?? data.small_groups) as unknown[];
  } else if (isObject(data)) {
    list = Object.entries(data).map(([name, value]) =>
      Array.isArray(value) ? { name, members: value } : isObject(value) ? { name, ...value } : value,
    );
  } else {
    return { ok: false, error: "Expected a list of groups." };
  }

  if (list.length === 0) return { ok: false, error: "There are no groups in that JSON." };
  if (list.length > LIMITS.groups) return { ok: false, error: `At most ${LIMITS.groups} groups.` };

  const groups: GroupInput[] = [];
  const ids = new Set<string>();
  for (const [i, raw] of list.entries()) {
    if (!isObject(raw)) return { ok: false, error: `Group ${i + 1} should be an object with a "name" and "members".` };
    const name = cleanText(raw.name ?? raw.title ?? raw.group);
    if (!name) return { ok: false, error: `Group ${i + 1} needs a "name".` };
    if (name.length > LIMITS.name) return { ok: false, error: `The name of group ${i + 1} is too long.` };

    const id = makeId(raw.id, name, `group-${i + 1}`);
    if (ids.has(id)) {
      return { ok: false, error: `Two groups would both get the id "${id}". Rename one, or give each an "id".` };
    }
    ids.add(id);

    const leaderRaw = raw.leader ?? raw.leaders;
    const leader = Array.isArray(leaderRaw) ? leaderRaw.map(cleanText).filter(Boolean).join(", ") : cleanText(leaderRaw);

    const membersRaw = raw.members ?? raw.students ?? [];
    if (!Array.isArray(membersRaw)) return { ok: false, error: `"members" in ${name} should be a list.` };
    if (membersRaw.length > LIMITS.membersPerGroup) {
      return { ok: false, error: `${name} has more than ${LIMITS.membersPerGroup} members.` };
    }
    const members: string[] = [];
    const seen = new Set<string>();
    for (const m of membersRaw) {
      const memberName = cleanText(isObject(m) ? m.name : m);
      if (!memberName) return { ok: false, error: `${name} has a member without a name.` };
      if (memberName.length > LIMITS.name) return { ok: false, error: `A member name in ${name} is too long.` };
      const key = memberName.toLowerCase();
      if (seen.has(key)) return { ok: false, error: `${memberName} is listed twice in ${name}.` };
      seen.add(key);
      members.push(memberName);
    }

    groups.push({ id, name, leader: leader ? leader.slice(0, LIMITS.name) : null, members });
  }
  return { ok: true, items: groups };
}

/**
 * Small group challenges. Accepts either:
 *   [{ "title": "Human pyramid", "description": "...", "points": 10 }]
 *   { "challenges": [ ...same... ] }
 * "name" works in place of "title"; points default to 1.
 */
export function parseChallenges(text: string): ParseResult<ChallengeInput> {
  const json = readJson(text);
  if (!json.ok) return json;
  const data = json.data;

  const list = Array.isArray(data) ? data : isObject(data) && Array.isArray(data.challenges) ? data.challenges : null;
  if (!list) return { ok: false, error: 'Expected a list of challenges, or { "challenges": [...] }.' };
  if (list.length === 0) return { ok: false, error: "There are no challenges in that JSON." };
  if (list.length > LIMITS.challenges) return { ok: false, error: `At most ${LIMITS.challenges} challenges.` };

  const challenges: ChallengeInput[] = [];
  const ids = new Set<string>();
  for (const [i, raw] of list.entries()) {
    const item = typeof raw === "string" ? { title: raw } : raw;
    if (!isObject(item)) return { ok: false, error: `Challenge ${i + 1} should be an object with a "title".` };
    const title = cleanText(item.title ?? item.name);
    if (!title) return { ok: false, error: `Challenge ${i + 1} needs a "title".` };
    if (title.length > LIMITS.name) return { ok: false, error: `The title of challenge ${i + 1} is too long.` };

    const id = makeId(item.id, title, `challenge-${i + 1}`);
    if (ids.has(id)) {
      return { ok: false, error: `Two challenges would both get the id "${id}". Rename one, or give each an "id".` };
    }
    ids.add(id);

    const description = cleanText(item.description ?? item.details);
    if (description.length > LIMITS.description) {
      return { ok: false, error: `The description of "${title}" is too long.` };
    }

    const pointsRaw = item.points ?? item.score ?? 1;
    const points = typeof pointsRaw === "string" && pointsRaw.trim() ? Number(pointsRaw) : pointsRaw;
    if (typeof points !== "number" || !Number.isInteger(points) || points < 0 || points > LIMITS.points) {
      return { ok: false, error: `"points" for "${title}" should be a whole number from 0 to ${LIMITS.points}.` };
    }

    challenges.push({ id, title, description: description || null, points });
  }
  return { ok: true, items: challenges };
}

export type VerseInput = { group: string; member: string; verses: string[] };

/**
 * Verses members have memorized, matched to groups and members by name (or group id). Accepts either:
 *   [{ "group": "Eagles", "member": "Ana Park", "verses": ["John 3:16", "Psalm 23:1"] }]
 *   { "verses": [ ...same... ] }
 *   { "Eagles": { "Ana Park": ["John 3:16"], "Ben Cho": ["Romans 8:28"] } }
 */
export function parseVerses(text: string): ParseResult<VerseInput> {
  const json = readJson(text);
  if (!json.ok) return json;
  const data = json.data;

  let list: unknown[];
  if (Array.isArray(data)) list = data;
  else if (isObject(data) && Array.isArray(data.verses)) list = data.verses;
  else if (isObject(data)) {
    list = [];
    for (const [group, members] of Object.entries(data)) {
      if (!isObject(members)) return { ok: false, error: `"${group}" should map member names to lists of verses.` };
      for (const [member, verses] of Object.entries(members)) list.push({ group, member, verses });
    }
  } else return { ok: false, error: "Expected a list of verse entries." };

  const items: VerseInput[] = [];
  let total = 0;
  for (const [i, raw] of list.entries()) {
    if (!isObject(raw)) return { ok: false, error: `Entry ${i + 1} should have "group", "member" and "verses".` };
    const group = cleanText(raw.group);
    const member = cleanText(raw.member ?? raw.name);
    if (!group || !member) return { ok: false, error: `Entry ${i + 1} needs a "group" and a "member".` };
    const versesRaw = raw.verses ?? (raw.verse !== undefined ? [raw.verse] : undefined);
    if (!Array.isArray(versesRaw)) return { ok: false, error: `"verses" for ${member} should be a list.` };
    const verses: string[] = [];
    for (const v of versesRaw) {
      const verse = typeof v === "string" ? normalizeVerse(v) : null;
      if (!verse) return { ok: false, error: `${member} has an empty or too long verse (max ${LIMITS.verse} characters).` };
      verses.push(verse);
    }
    total += verses.length;
    items.push({ group, member, verses });
  }
  if (total === 0) return { ok: false, error: "There are no verses in that JSON." };
  if (total > 20_000) return { ok: false, error: "Too many verses in one file." };
  return { ok: true, items };
}

export type VersePointsInput = { reference: string; points: number };

/**
 * The list of verses and what each is worth. Accepts any of:
 *   [{ "reference": "John 3:16", "points": 5 }]
 *   { "verses": [ ...same... ] }
 *   { "John 3:16": 5, "Psalm 23:1": 3 }
 * "verse" works in place of "reference".
 */
export function parseVersePoints(text: string): ParseResult<VersePointsInput> {
  const json = readJson(text);
  if (!json.ok) return json;
  const data = json.data;

  let list: unknown[];
  if (Array.isArray(data)) list = data;
  else if (isObject(data) && Array.isArray(data.verses)) list = data.verses;
  else if (isObject(data)) list = Object.entries(data).map(([reference, points]) => ({ reference, points }));
  else return { ok: false, error: "Expected a list of verses with points." };

  if (list.length === 0) return { ok: false, error: "There are no verses in that JSON." };
  if (list.length > 2000) return { ok: false, error: "At most 2000 verses." };

  const items: VersePointsInput[] = [];
  const seen = new Set<string>();
  for (const [i, raw] of list.entries()) {
    if (!isObject(raw)) return { ok: false, error: `Verse ${i + 1} should have a "reference" and "points".` };
    const reference = normalizeVerse(cleanText(raw.reference ?? raw.verse));
    if (!reference) return { ok: false, error: `Verse ${i + 1} needs a "reference" (up to ${LIMITS.verse} characters).` };
    const key = reference.toLowerCase();
    if (seen.has(key)) return { ok: false, error: `${reference} is listed twice.` };
    seen.add(key);
    const pointsRaw = raw.points ?? raw.score;
    const points = typeof pointsRaw === "string" && pointsRaw.trim() ? Number(pointsRaw) : pointsRaw;
    if (typeof points !== "number" || !Number.isInteger(points) || points < 0 || points > LIMITS.points) {
      return { ok: false, error: `"points" for ${reference} should be a whole number from 0 to ${LIMITS.points}.` };
    }
    items.push({ reference, points });
  }
  return { ok: true, items };
}

/** Reads a whole number in [0, max]; blank gives null. */
export function parsePoints(input: string, max: number = LIMITS.points): number | null | "invalid" {
  const text = input.trim();
  if (!text) return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : "invalid";
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Each weight's share as whole percentages that add up to exactly 100 (0s if every weight is 0). */
export function weightShares(weights: Weights): Record<Category, number> {
  const sum = CATEGORIES.reduce((s, c) => s + Math.max(0, weights[c]), 0);
  const shares = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  if (sum === 0) return shares;
  // Round down, then hand the leftover points to the largest remainders (1/1/1 → 34/33/33)
  const exact = CATEGORIES.map((c) => ({ c, value: (Math.max(0, weights[c]) / sum) * 100 }));
  for (const { c, value } of exact) shares[c] = Math.floor(value);
  let left = 100 - CATEGORIES.reduce((s, c) => s + shares[c], 0);
  for (const { c } of [...exact].sort((a, b) => (b.value % 1) - (a.value % 1))) {
    if (left-- <= 0) break;
    shares[c]++;
  }
  return shares;
}

/**
 * Ranks the groups. Each category's points (verse points, activity points,
 * challenge points) are added up, then multiplied by that category's share of
 * the weights: total = verses × share + activities × share + challenges × share.
 */
export function computeStandings(groups: GroupTotals[], weights: Weights): Standing[] {
  const weightSum = CATEGORIES.reduce((s, c) => s + Math.max(0, weights[c]), 0);
  const share = (c: Category) => (weightSum > 0 ? Math.max(0, weights[c]) / weightSum : 0);

  const scored = groups.map((g) => {
    const points: Record<Category, number> = {
      verses: g.versePoints,
      activities: g.activityPoints,
      challenges: g.challengePoints,
    };
    const weighted = Object.fromEntries(CATEGORIES.map((c) => [c, round1(points[c] * share(c))])) as Record<
      Category,
      number
    >;
    const total = round1(CATEGORIES.reduce((sum, c) => sum + points[c] * share(c), 0));
    return { ...g, rank: 0, points, weighted, total };
  });

  scored.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  scored.forEach((s, i) => {
    s.rank = i > 0 && s.total === scored[i - 1].total ? scored[i - 1].rank : i + 1;
  });
  return scored;
}
