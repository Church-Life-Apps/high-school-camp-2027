"use client";

import { useActionState, useState } from "react";
import { addVersesAction } from "../camp-actions";
import FormResult, { fieldClass, IDLE, labelClass, primaryButton } from "../FormResult";
import type { GroupView } from "../../../lib/camp";
import { DEFAULT_VERSE_POINTS } from "../../../lib/camp-rules";

/** Record one verse for one or more members of a group. */
type Props = {
  groups: GroupView[];
  knownVerses: string[];
  /** Points per verse, keyed by lowercased reference. */
  versePoints: Record<string, number>;
};

export default function VerseForm({ groups, knownVerses, versePoints }: Props) {
  const [state, action, pending] = useActionState(addVersesAction, IDLE);
  const [groupId, setGroupId] = useState(groups[0]?.id ?? "");
  const [reference, setReference] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [lastState, setLastState] = useState(state);

  // After a save, clear the ticks (keep the verse: often several groups recite the same one)
  if (state !== lastState) {
    setLastState(state);
    if (state.status === "success") setSelected(new Set());
  }

  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const trimmed = reference.trim().replace(/\s+/g, " ").toLowerCase();
  const listedPoints = trimmed ? versePoints[trimmed] : undefined;
  const members = group?.members ?? [];

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <form action={action} className="flex flex-col gap-5 font-sans">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>VERSE</span>
          <input
            name="reference"
            list="known-verses"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="John 3:16"
            autoComplete="off"
            className={fieldClass}
          />
          <datalist id="known-verses">
            {knownVerses.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
          {trimmed && (
            <span className="text-xs text-hsc-ink/60">
              {listedPoints !== undefined
                ? `Worth ${listedPoints} point${listedPoints === 1 ? "" : "s"}`
                : `Not in the verse list: worth ${DEFAULT_VERSE_POINTS} point`}
            </span>
          )}
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>SMALL GROUP</span>
          <select
            value={group?.id ?? ""}
            onChange={(e) => {
              setGroupId(e.target.value);
              setSelected(new Set());
            }}
            className={fieldClass}
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.members.length})
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className={`${labelClass} mb-3`}>WHO RECITED IT</legend>
        <div className="flex gap-4 font-mono text-xs">
          <button type="button" onClick={() => setSelected(new Set(members.map((m) => m.id)))} className="hover:underline">
            Select all
          </button>
          <button type="button" onClick={() => setSelected(new Set())} className="hover:underline">
            Clear
          </button>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-hsc-ink/60">This group has no members.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((m) => (
              <li key={m.id}>
                <label
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 text-sm ${
                    selected.has(m.id) ? "border-hsc-royal bg-hsc-royal/10" : "border-transparent bg-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      name="member"
                      value={m.id}
                      checked={selected.has(m.id)}
                      onChange={() => toggle(m.id)}
                    />
                    <span className="truncate">{m.name}</span>
                  </span>
                  <span className="font-mono text-xs text-hsc-ink/60" title="Verses memorized">
                    {m.verses}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <div>
        <button type="submit" disabled={pending || selected.size === 0 || !reference.trim()} className={primaryButton}>
          {pending ? "Saving…" : `Record for ${selected.size} member${selected.size === 1 ? "" : "s"}`}
        </button>
      </div>
      <FormResult state={state} />
    </form>
  );
}
