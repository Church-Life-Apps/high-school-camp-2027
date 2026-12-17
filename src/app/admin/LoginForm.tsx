"use client";

import { useActionState } from "react";
import { usePathname } from "next/navigation";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  // Come back to this admin page after signing in
  const pathname = usePathname();

  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-4">
      <input type="hidden" name="next" value={pathname} />
      <label htmlFor="admin-password" className="font-mono text-xs font-medium tracking-[0.16em]">
        PASSWORD
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        autoFocus
        className="h-12 rounded-xl border-4 border-hsc-royal bg-white px-4 font-sans text-base focus:border-hsc-bright focus:outline-none"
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
