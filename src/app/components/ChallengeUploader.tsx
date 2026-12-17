"use client";

import { useState } from "react";
import PhotoUploader from "./PhotoUploader";

type Props = {
  groups: { id: string; name: string }[];
  challenges: { id: string; title: string; points: number; description: string | null }[];
  /** challengeId → groupId → photo count, to show what's already done. */
  completions?: Record<string, Record<string, number>>;
  /** A signed-in leader's group: no group picker is shown. */
  fixedGroup?: { id: string; name: string } | null;
};

const selectClass =
  "h-12 rounded-xl border-4 border-hsc-royal bg-white px-4 font-sans text-base focus:border-hsc-bright focus:outline-none";

/** Pick a small group and a challenge, then upload photos as that group's entry. */
export default function ChallengeUploader({ groups, challenges, completions = {}, fixedGroup }: Props) {
  const [chosenGroupId, setGroupId] = useState("");
  const groupId = fixedGroup?.id ?? chosenGroupId;
  const [challengeId, setChallengeId] = useState("");
  const challenge = challenges.find((c) => c.id === challengeId);
  const done = (cId: string) => (groupId ? (completions[cId]?.[groupId] ?? 0) : 0);

  return (
    <div className="flex flex-col gap-4 font-sans">
      <div className="grid gap-4 sm:grid-cols-2">
        {!fixedGroup && (
          <label className="flex flex-col gap-2">
            <span className="font-mono text-xs font-medium tracking-[0.16em]">SMALL GROUP</span>
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className={selectClass}>
              <option value="">Choose a group…</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-2">
          <span className="font-mono text-xs font-medium tracking-[0.16em]">CHALLENGE</span>
          <select value={challengeId} onChange={(e) => setChallengeId(e.target.value)} className={selectClass}>
            <option value="">Choose a challenge…</option>
            {challenges.map((c) => (
              <option key={c.id} value={c.id}>
                {done(c.id) > 0 ? "✓ " : ""}
                {c.title} ({c.points} pt{c.points === 1 ? "" : "s"})
              </option>
            ))}
          </select>
        </label>
      </div>

      {challenge?.description && <p className="text-sm text-hsc-ink/70">{challenge.description}</p>}

      {groupId && challenge ? (
        <>
          {done(challenge.id) > 0 && (
            <p className="text-sm font-medium text-hsc-navy">
              Already completed: {done(challenge.id)} photo{done(challenge.id) === 1 ? "" : "s"} uploaded. More are
              welcome but don&apos;t add points.
            </p>
          )}
          {/* key: a fresh uploader (and progress list) for each group + challenge */}
          <PhotoUploader
            key={`${groupId}/${challenge.id}`}
            folder={`challenges/${challenge.id}/${groupId}`}
            challenge={{ challengeId: challenge.id, groupId }}
          />
        </>
      ) : (
        <p className="text-sm text-hsc-ink/60">
          {fixedGroup ? "Choose a challenge" : "Choose a group and a challenge"} to upload photos for it.
        </p>
      )}
    </div>
  );
}
