export const MAX_NAME_LENGTH = 16;

const ALLOWED = /^[\p{L}\p{N} '._-]+$/u;

// Small blocklist for a camp audience. Matched against a simplified version of
// the name (lowercase, letters only, common number swaps undone), so "Sh1t" and
// "s.h.i.t" are caught too. Anything that slips through can be removed in /admin.
const BLOCKED = [
  "fuck", "shit", "bitch", "cunt", "dick", "cock", "pussy", "asshole", "bastard",
  "slut", "whore", "fag", "nigg", "retard", "penis", "vagina", "porn", "nazi",
  "hitler", "rape", "dildo", "boob", "tits", "cum", "jizz", "wank", "twat",
];

const SWAPS: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s" };

function simplify(name: string) {
  return name
    .toLowerCase()
    .replace(/[013457@$]/g, (c) => SWAPS[c])
    .replace(/[^a-z]/g, "");
}

/** Returns the cleaned name, or an error message for the player. */
export function checkName(raw: unknown): { name: string } | { error: string } {
  if (typeof raw !== "string") return { error: "Enter a name." };
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!name) return { error: "Enter a name." };
  if (name.length > MAX_NAME_LENGTH) return { error: `Keep it to ${MAX_NAME_LENGTH} characters.` };
  if (!ALLOWED.test(name)) return { error: "Use letters, numbers, spaces and - _ ' . only." };
  const simple = simplify(name);
  if (BLOCKED.some((word) => simple.includes(word))) return { error: "Please pick a different name." };
  return { name };
}
