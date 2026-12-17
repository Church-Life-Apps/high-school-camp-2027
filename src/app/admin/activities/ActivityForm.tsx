"use client";

import { useActionState, useState } from "react";
import type { ActivityView } from "../../../lib/camp";
import { saveActivityAction } from "../camp-actions";
import FormResult, { fieldClass, IDLE, labelClass, primaryButton } from "../FormResult";

type Props = { groups: { id: string; name: string }[]; activity?: ActivityView };

/** Adds an activity (no activity given) or edits one, with points for each group. */
export default function ActivityForm({ groups, activity }: Props) {
  const [state, action, pending] = useActionState(saveActivityAction, IDLE);
  const initial = () => ({
    name: activity?.name ?? "",
    points: Object.fromEntries(groups.map((g) => [g.id, activity?.scores[g.id]?.toString() ?? ""])),
  });
  const [form, setForm] = useState(initial);
  const [lastState, setLastState] = useState(state);

  // A new activity's form empties after saving; an edited one keeps its values
  if (state !== lastState) {
    setLastState(state);
    if (state.status === "success" && !activity) setForm(initial());
  }

  return (
    <form action={action} className="flex flex-col gap-4 font-sans">
      {activity && <input type="hidden" name="id" value={activity.id} />}
      <label className="flex max-w-md flex-col gap-2">
        <span className={labelClass}>ACTIVITY</span>
        <input
          name="name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="Capture the flag"
          maxLength={100}
          className={fieldClass}
        />
      </label>
      <fieldset>
        <legend className={`${labelClass} mb-2`}>POINTS PER GROUP</legend>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {groups.map((g) => (
            <label key={g.id} className="flex items-center justify-between gap-2 rounded-xl bg-white py-1.5 pr-1.5 pl-4 text-sm">
              <span className="truncate">{g.name}</span>
              <input
                name={`points:${g.id}`}
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={form.points[g.id] ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, points: { ...f.points, [g.id]: e.target.value } }))}
                aria-label={`Points for ${g.name}`}
                className="h-9 w-20 rounded-lg border-2 border-hsc-ink/15 px-2 text-right focus:border-hsc-royal focus:outline-none"
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-hsc-ink/60">
          Give the winner the most points (e.g. 1st 10, 2nd 5, 3rd 3). Leave a group blank if it didn&apos;t take part.
        </p>
      </fieldset>
      <div>
        <button type="submit" disabled={pending || !form.name.trim()} className={primaryButton}>
          {pending ? "Saving…" : activity ? "Save changes" : "Add activity"}
        </button>
      </div>
      <FormResult state={state} />
    </form>
  );
}
