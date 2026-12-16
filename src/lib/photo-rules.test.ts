import { describe, expect, it } from "vitest";
import { buildKey, normalizeFolder } from "./photo-rules";

describe("normalizeFolder", () => {
  it("lowercases and trims slashes and spaces", () => {
    expect(normalizeFolder(" /2027/Groups/Eagles/ ")).toBe("2027/groups/eagles");
  });

  it("allows dashes inside a part", () => {
    expect(normalizeFolder("2027/small-groups/team-1")).toBe("2027/small-groups/team-1");
  });

  it.each([
    "",
    "/",
    "../x",
    "2027/../secret",
    "a//b",
    "a/./b",
    "has space",
    "under_score",
    "-leading",
    "trailing-",
    "double--dash",
    "a/b/c/d/e/f",
    "x".repeat(201),
  ])("rejects %j", (input) => {
    expect(normalizeFolder(input)).toBeNull();
  });
});

describe("buildKey", () => {
  it("puts the photo under photos/<folder>", () => {
    expect(buildKey("2027/groups/eagles", "abc", "image/jpeg")).toBe("photos/2027/groups/eagles/abc.jpg");
  });

  it("rejects types that aren't images", () => {
    expect(() => buildKey("x", "abc", "text/html")).toThrow();
  });
});
