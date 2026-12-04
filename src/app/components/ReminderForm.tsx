"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "../actions/subscribe";

const INITIAL: SubscribeState = { status: "idle", message: "" };

export default function ReminderForm() {
  const [state, action, pending] = useActionState(subscribe, INITIAL);

  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex items-center" aria-label="Sign up for reminders">
        <label htmlFor="reminder-email" className="sr-only">
          Email address
        </label>
        <input
          id="reminder-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="your@email.com"
          defaultValue={state.status === "error" ? state.email : ""}
          className="h-[57px] min-w-0 flex-1 rounded-xl border-4 border-hsc-royal bg-transparent px-4 font-sans text-sm leading-[1.2] text-white placeholder:text-hsc-placeholder focus:border-hsc-bright focus:outline-none sm:px-6"
        />

        {/* Honeypot for bots. Hidden from people and screen readers. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <span aria-hidden className="h-[33px] w-2 shrink-0 bg-hsc-royal" />
        <button
          type="submit"
          disabled={pending}
          className="h-[57px] shrink-0 rounded-xl bg-hsc-royal px-4 font-sans text-sm leading-[1.2] font-semibold text-white transition-colors hover:bg-hsc-bright disabled:cursor-wait disabled:opacity-70 sm:px-7"
        >
          {pending ? "Sending…" : "Get a Reminder"}
        </button>
      </form>

      <p
        role="status"
        className={`min-h-5 font-sans text-sm font-medium ${state.status === "error" ? "text-hsc-pink" : "text-hsc-link"}`}
      >
        {state.message}
      </p>
    </div>
  );
}
