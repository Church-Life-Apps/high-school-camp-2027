"use client";

import { useActionState, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS, weightShares, type Category, type Weights } from "../../../lib/camp-rules";
import { saveWeightsAction } from "../camp-actions";
import FormResult, { IDLE, labelClass, primaryButton } from "../FormResult";

/** Each category's share of the score, entered as percentages that add up to 100. */
export default function WeightsForm({ weights }: { weights: Weights }) {
  const [state, action, pending] = useActionState(saveWeightsAction, IDLE);
  // Older weights like 1 / 2 / 1 open as their percentages (25 / 50 / 25)
  const [values, setValues] = useState(() => {
    const shares = weightShares(weights);
    return Object.fromEntries(CATEGORIES.map((c) => [c, String(shares[c])])) as Record<Category, string>;
  });
  const total = CATEGORIES.reduce((sum, c) => sum + (Number(values[c]) || 0), 0);
  const valid = total === 100 && CATEGORIES.every((c) => /^\d{1,3}$/.test(values[c].trim()));

  return (
    <form action={action} className="flex flex-col gap-4 font-sans">
      <div className="grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <label key={c} className="flex flex-col gap-2 rounded-xl bg-white p-4">
            <span className={labelClass}>{CATEGORY_LABELS[c].toUpperCase()}</span>
            <span className="flex items-center rounded-xl border-2 border-hsc-ink/15 focus-within:border-hsc-royal">
              <input
                name={c}
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                required
                value={values[c]}
                onChange={(e) => setValues((v) => ({ ...v, [c]: e.target.value }))}
                className="h-14 w-full min-w-0 rounded-xl bg-transparent px-4 text-right font-display text-3xl tabular-nums focus:outline-none"
              />
              <span className="pr-4 font-display text-3xl">%</span>
            </span>
          </label>
        ))}
      </div>
      <p
        aria-live="polite"
        className={`font-mono text-sm font-semibold ${total === 100 ? "text-hsc-navy" : "text-hsc-pink-dark"}`}
      >
        TOTAL {total}%{total !== 100 && ` · must add up to 100% (${total < 100 ? `${100 - total}% left` : `${total - 100}% over`})`}
      </p>
      <p className="max-w-3xl text-xs text-hsc-ink/60">
        Each category&apos;s total points are multiplied by its percentage, and the three results are added up for the
        team&apos;s score.
      </p>
      <div>
        <button type="submit" disabled={pending || !valid} className={primaryButton}>
          {pending ? "Saving…" : "Save weights"}
        </button>
      </div>
      <FormResult state={state} />
    </form>
  );
}
