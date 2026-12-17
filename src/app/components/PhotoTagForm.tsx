"use client";

import { useState } from "react";
import { tagPhotoAction } from "../actions/photos";

export type TagOptions = { challenges: { id: string; title: string }[]; groups: { id: string; name: string }[] };

const selectClass = "w-full min-w-0 rounded border border-hsc-ink/20 bg-white px-1 py-1";

/** Admin picker that tags a photo to a challenge + group, or untags it ("Not a challenge"). */
export default function PhotoTagForm({
  id,
  challengeId,
  groupId,
  options,
}: {
  id: string;
  challengeId: string | null;
  groupId: string | null;
  options: TagOptions;
}) {
  const [challenge, setChallenge] = useState(challengeId ?? "");
  const [group, setGroup] = useState(groupId ?? "");
  // "Not a challenge" untags whatever the group says; a challenge also needs a group
  const changed = challenge ? challenge !== challengeId || group !== groupId : challengeId !== null;
  const complete = !challenge || Boolean(group);

  return (
    <form action={tagPhotoAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={id} />
      <select
        name="challengeId"
        aria-label="Challenge"
        value={challenge}
        onChange={(e) => setChallenge(e.target.value)}
        className={selectClass}
      >
        <option value="">Not a challenge</option>
        {options.challenges.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
      <div className="flex gap-1">
        <select
          name="groupId"
          aria-label="Small group"
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          className={selectClass}
        >
          <option value="">Group…</option>
          {options.groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!changed || !complete}
          className="rounded bg-hsc-navy px-2 font-mono text-white disabled:opacity-30"
        >
          {challenge || !challengeId ? "Tag" : "Untag"}
        </button>
      </div>
    </form>
  );
}
