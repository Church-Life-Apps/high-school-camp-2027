import type { FormState } from "./camp-actions";

export const IDLE: FormState = { status: "idle", message: "" };

export const fieldClass =
  "h-11 rounded-xl border-2 border-hsc-ink/15 bg-white px-4 font-sans text-base focus:border-hsc-royal focus:outline-none";
export const primaryButton =
  "h-11 rounded-full bg-hsc-navy px-6 font-mono text-sm font-semibold text-white transition-colors hover:bg-hsc-royal disabled:cursor-not-allowed disabled:opacity-50";
export const labelClass = "font-mono text-xs font-medium tracking-[0.16em]";

/** Success or error message from a form action. */
export default function FormResult({ state }: { state: FormState }) {
  if (state.status === "idle" || state.status === "confirm") return null;
  return (
    <p
      role="status"
      className={`rounded-xl px-4 py-3 font-sans text-sm font-medium ${
        state.status === "success" ? "bg-hsc-royal/10 text-hsc-navy" : "bg-hsc-pink/10 text-hsc-pink-dark"
      }`}
    >
      {state.message}
    </p>
  );
}
