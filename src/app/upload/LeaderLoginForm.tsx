"use client";

import { useActionState } from "react";
import { leaderLogin } from "./actions";

const labelClass = "flex flex-col gap-2 font-mono text-xs font-medium tracking-[0.16em]";
const inputClass =
  "h-12 min-w-0 rounded-xl border-4 border-hsc-royal bg-white px-4 font-sans text-base tracking-normal focus:border-hsc-bright focus:outline-none";

/** groups: the small groups to choose from (none before groups are imported). */
export default function LeaderLoginForm({ groups }: { groups: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(leaderLogin, {});

  return (
    <form action={action} className="flex w-full max-w-3xl flex-col gap-4">
      {/* One row on wide screens, stacked on phones */}
      <div className={`grid gap-4 ${groups.length > 0 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        <label className={labelClass}>
          YOUR NAME
          <input name="name" required maxLength={60} autoComplete="name" autoFocus className={inputClass} />
        </label>
        {groups.length > 0 && (
          <label className={labelClass}>
            SMALL GROUP
            <select name="group" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Choose your group…
              </option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={labelClass}>
          LEADER PASSWORD
          <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
        </label>
      </div>
      <div>
        <button
          type="submit"
          disabled={pending}
          className="h-12 rounded-full bg-hsc-navy px-8 font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-royal disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Checking…" : "Sign in"}
        </button>
      </div>
      <p role="alert" className="min-h-5 font-sans text-sm font-medium text-hsc-pink-dark">
        {state.error}
      </p>
    </form>
  );
}
