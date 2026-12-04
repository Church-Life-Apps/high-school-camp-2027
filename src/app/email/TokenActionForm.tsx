"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { TokenActionState } from "./actions";

const IDLE: TokenActionState = { status: "idle" };

type Messages = Record<Exclude<TokenActionState["status"], "idle">, string>;

type Props = {
  token: string;
  action: (prev: TokenActionState, formData: FormData) => Promise<TokenActionState>;
  intro: string;
  buttonLabel: string;
  messages: Messages;
};

/**
 * Shows a button that runs the action. The link alone never changes anything,
 * because email scanners open links automatically.
 */
export default function TokenActionForm({ token, action, intro, buttonLabel, messages }: Props) {
  const [state, formAction, pending] = useActionState(action, IDLE);

  if (state.status !== "idle") {
    return (
      <div role="status" className="flex flex-col items-start gap-6">
        <p className="font-sans text-lg">{messages[state.status]}</p>
        <Link href="/" className="font-mono text-sm font-medium text-hsc-link underline underline-offset-4 hover:text-white">
          Back to the HSC/27 site
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col items-start gap-6">
      <p className="font-sans text-lg">{intro}</p>
      <input type="hidden" name="token" value={token} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-hsc-pink px-9 py-3 font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-pink-dark disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "One moment…" : buttonLabel}
      </button>
    </form>
  );
}
