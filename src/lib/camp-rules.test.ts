import { describe, expect, it } from "vitest";
import {
  computeStandings,
  normalizeVerse,
  parseChallenges,
  parseGroups,
  parsePoints,
  parseVersePoints,
  parseVerses,
  slugify,
  weightShares,
  type GroupTotals,
} from "./camp-rules";

describe("slugify", () => {
  it("makes folder-safe ids", () => {
    expect(slugify("Mighty Eagles!")).toBe("mighty-eagles");
    expect(slugify("  Café  Crew ")).toBe("cafe-crew");
    expect(slugify("🔥🔥")).toBe("");
  });
});

describe("parseGroups", () => {
  it("reads a list of groups with string or object members", () => {
    const result = parseGroups(
      JSON.stringify([{ name: "Eagles", leader: ["Sam", "Jo"], members: ["Ana", { name: " Ben  Li " }] }]),
    );
    expect(result).toEqual({
      ok: true,
      items: [{ id: "eagles", name: "Eagles", leader: "Sam, Jo", members: ["Ana", "Ben Li"] }],
    });
  });

  it("reads { groups: [...] } and a name → members map", () => {
    const wrapped = parseGroups(JSON.stringify({ groups: [{ name: "Hawks", members: [] }] }));
    expect(wrapped.ok && wrapped.items[0].id).toBe("hawks");

    const map = parseGroups(JSON.stringify({ Eagles: ["Ana"], Hawks: { leader: "Jo", members: ["Cy"] } }));
    expect(map.ok && map.items.map((g) => [g.name, g.leader, g.members])).toEqual([
      ["Eagles", null, ["Ana"]],
      ["Hawks", "Jo", ["Cy"]],
    ]);
  });

  it("uses an explicit id", () => {
    const result = parseGroups(JSON.stringify([{ id: "Group 1", name: "Eagles" }]));
    expect(result.ok && result.items[0].id).toBe("group-1");
  });

  it("rejects bad input with a helpful message", () => {
    expect(parseGroups("{nope")).toMatchObject({ ok: false });
    expect(parseGroups("[]")).toMatchObject({ ok: false });
    expect(parseGroups(JSON.stringify([{ members: [] }]))).toMatchObject({ ok: false, error: expect.stringMatching(/name/) });
    expect(parseGroups(JSON.stringify([{ name: "A", members: ["Ana", "ana"] }]))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/twice/),
    });
    expect(parseGroups(JSON.stringify([{ name: "Eagles!" }, { name: "eagles" }]))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/id "eagles"/),
    });
  });
});

describe("parseChallenges", () => {
  it("reads challenges with defaults", () => {
    const result = parseChallenges(
      JSON.stringify({ challenges: [{ title: "Human pyramid", points: 10, description: "Five people" }, { name: "Sing", points: "3" }, "Hug a tree"] }),
    );
    expect(result).toEqual({
      ok: true,
      items: [
        { id: "human-pyramid", title: "Human pyramid", description: "Five people", points: 10 },
        { id: "sing", title: "Sing", description: null, points: 3 },
        { id: "hug-a-tree", title: "Hug a tree", description: null, points: 1 },
      ],
    });
  });

  it("rejects bad points", () => {
    expect(parseChallenges(JSON.stringify([{ title: "A", points: -1 }]))).toMatchObject({ ok: false });
    expect(parseChallenges(JSON.stringify([{ title: "A", points: 1.5 }]))).toMatchObject({ ok: false });
    expect(parseChallenges(JSON.stringify([{ title: "A", points: "lots" }]))).toMatchObject({ ok: false });
  });
});

describe("normalizeVerse / parsePoints", () => {
  it("cleans verse references", () => {
    expect(normalizeVerse("  John  3:16 ")).toBe("John 3:16");
    expect(normalizeVerse("   ")).toBeNull();
  });

  it("reads points", () => {
    expect(parsePoints("")).toBeNull();
    expect(parsePoints(" 12 ")).toBe(12);
    expect(parsePoints("-3")).toBe("invalid");
    expect(parsePoints("2.5")).toBe("invalid");
  });
});

const group = (id: string, patch: Partial<GroupTotals>): GroupTotals => ({
  id,
  name: id,
  members: 10,
  verses: 0,
  versePoints: 0,
  activityPoints: 0,
  challengePoints: 0,
  challengesDone: 0,
  ...patch,
});

describe("computeStandings", () => {
  it("adds up each category's points and weights them by share", () => {
    const standings = computeStandings(
      [
        group("a", { versePoints: 40, activityPoints: 10, challengePoints: 30 }),
        group("b", { versePoints: 20, activityPoints: 50, challengePoints: 10 }),
      ],
      { verses: 2, activities: 1, challenges: 1 }, // 50% / 25% / 25%
    );
    const [first, second] = standings;
    expect(first.id).toBe("a");
    expect(first.points).toEqual({ verses: 40, activities: 10, challenges: 30 });
    expect(first.weighted).toEqual({ verses: 20, activities: 2.5, challenges: 7.5 });
    expect(first.total).toBe(30);
    expect(second.total).toBe(25);
    expect(second.rank).toBe(2);
  });

  it("shares ranks on ties and gives 0 when weights are all 0", () => {
    const tied = computeStandings([group("b", { activityPoints: 5 }), group("a", { activityPoints: 5 })], {
      verses: 1,
      activities: 1,
      challenges: 1,
    });
    expect(tied.map((s) => [s.id, s.rank])).toEqual([
      ["a", 1],
      ["b", 1],
    ]);
    const zero = computeStandings([group("a", { versePoints: 9 })], { verses: 0, activities: 0, challenges: 0 });
    expect(zero[0].total).toBe(0);
  });

  it("reports weight shares", () => {
    expect(weightShares({ verses: 40, activities: 30, challenges: 30 })).toEqual({
      verses: 40,
      activities: 30,
      challenges: 30,
    });
    expect(weightShares({ verses: 0, activities: 0, challenges: 0 })).toEqual({ verses: 0, activities: 0, challenges: 0 });
    // Always adds up to 100
    expect(weightShares({ verses: 1, activities: 1, challenges: 1 })).toEqual({ verses: 34, activities: 33, challenges: 33 });
    expect(weightShares({ verses: 1, activities: 2, challenges: 1 })).toEqual({ verses: 25, activities: 50, challenges: 25 });
  });
});

describe("parseVersePoints", () => {
  it("reads a reference → points map and lists", () => {
    expect(parseVersePoints(JSON.stringify({ "John 3:16": 5, " Psalm  23:1 ": "3" }))).toEqual({
      ok: true,
      items: [
        { reference: "John 3:16", points: 5 },
        { reference: "Psalm 23:1", points: 3 },
      ],
    });
    const list = parseVersePoints(JSON.stringify({ verses: [{ verse: "Romans 8:28", points: 2 }] }));
    expect(list.ok && list.items[0]).toEqual({ reference: "Romans 8:28", points: 2 });
  });

  it("rejects duplicates and bad points", () => {
    expect(parseVersePoints(JSON.stringify([{ reference: "John 3:16", points: 1 }, { reference: "john 3:16", points: 2 }]))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/twice/),
    });
    expect(parseVersePoints(JSON.stringify({ "John 3:16": -1 }))).toMatchObject({ ok: false });
    expect(parseVersePoints(JSON.stringify({ "John 3:16": null }))).toMatchObject({ ok: false });
  });
});

describe("parseVerses", () => {
  it("reads lists and group → member maps", () => {
    expect(parseVerses(JSON.stringify([{ group: "Eagles", member: "Ana", verses: [" John  3:16 "] }]))).toEqual({
      ok: true,
      items: [{ group: "Eagles", member: "Ana", verses: ["John 3:16"] }],
    });
    const map = parseVerses(JSON.stringify({ Eagles: { Ana: ["Psalm 23:1"], Ben: ["Romans 8:28", "John 1:1"] } }));
    expect(map.ok && map.items.map((v) => [v.member, v.verses.length])).toEqual([
      ["Ana", 1],
      ["Ben", 2],
    ]);
  });

  it("rejects bad entries", () => {
    expect(parseVerses(JSON.stringify([{ group: "Eagles", verses: ["John 3:16"] }]))).toMatchObject({ ok: false });
    expect(parseVerses(JSON.stringify([{ group: "Eagles", member: "Ana", verses: "John 3:16" }]))).toMatchObject({ ok: false });
    expect(parseVerses(JSON.stringify([{ group: "Eagles", member: "Ana", verses: [] }]))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/no verses/),
    });
  });
});
