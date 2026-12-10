"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "../actions/subscribe";

const INITIAL: SubscribeState = { status: "idle", message: "" };

// Email Bar (components.md): Email Text Input + Email Button + Email Feedback Text.
// The feedback row always reserves its height so the layout doesn't jump.
export default function EmailReminderForm() {
  const [state, action, pending] = useActionState(subscribe, INITIAL);

  return (
    <div className="flex w-full flex-col">
      <form action={action} className="flex" aria-label="Sign up for a reminder">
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
          disabled={pending}
          defaultValue={state.status === "error" ? state.email : ""}
          className="h-[57px] min-w-0 flex-1 rounded-l bg-violet px-6 font-sans text-sm text-white transition-colors placeholder:text-white/60 hover:bg-violet-dark focus:bg-violet-dark focus:shadow-[inset_0_0_0_2px_var(--color-violet-ring)] focus:outline-none disabled:bg-violet-dark/40 disabled:text-white/40 disabled:shadow-[inset_0_0_0_2px_rgb(139_73_255/0.4)]"
        />

        {/* Honeypot for bots. Hidden from people and screen readers. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="h-[57px] shrink-0 rounded-r bg-white px-5 font-mono text-sm font-semibold whitespace-nowrap text-black uppercase transition-colors hover:bg-[#d4d4d4] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-black disabled:cursor-wait disabled:bg-[#d4d4d4]/40 disabled:text-black/40 sm:px-7"
        >
          {pending ? "Sending…" : "Get a Reminder"}
        </button>
      </form>

      <p
        role="status"
        className={`min-h-[25px] pt-2 font-sans text-sm ${state.status === "error" ? "text-orange" : "text-success"}`}
      >
        {state.message}
      </p>
    </div>
  );
}
