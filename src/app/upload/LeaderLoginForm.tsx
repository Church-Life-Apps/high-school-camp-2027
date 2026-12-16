"use client";

import { useActionState } from "react";
import { leaderLogin } from "./actions";

const inputClass =
  "h-12 rounded-xl border-4 border-hsc-royal bg-white px-4 font-sans text-base focus:border-hsc-bright focus:outline-none";

export default function LeaderLoginForm() {
  const [state, action, pending] = useActionState(leaderLogin, {});

  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-4">
      <label htmlFor="leader-name" className="font-mono text-xs font-medium tracking-[0.16em]">
        YOUR NAME
      </label>
      <input id="leader-name" name="name" required maxLength={60} autoComplete="name" autoFocus className={inputClass} />
      <label htmlFor="leader-password" className="font-mono text-xs font-medium tracking-[0.16em]">
        LEADER PASSWORD
      </label>
      <input
        id="leader-password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className={inputClass}
      />
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-full bg-hsc-navy font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-royal disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Checking…" : "Sign in"}
      </button>
      <p role="alert" className="min-h-5 font-sans text-sm font-medium text-hsc-pink-dark">
        {state.error}
      </p>
    </form>
  );
}
