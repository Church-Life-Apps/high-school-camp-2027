"use client";

import { useActionState, useState } from "react";
import type { FormState } from "./camp-actions";
import FormResult, { fieldClass, IDLE, labelClass, primaryButton } from "./FormResult";

type Props = {
  id: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** Example JSON shown as the placeholder and behind "Use example". */
  example: string;
  buttonLabel: string;
  /** Replaces the default note about importing replacing the current list. */
  note?: string;
};

const REPLACE_NOTE =
  "Importing replaces the current list: items missing from the file are removed. Ids come from names, so keep names the same (or add an \"id\") to keep what's already recorded.";

/** Paste JSON or pick a .json file, then import it. Asks again before anything recorded is deleted. */
export default function JsonImport({ id, action, example, buttonLabel, note = REPLACE_NOTE }: Props) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [fileError, setFileError] = useState("");
  // The confirm box only applies to the exact JSON it was asked about
  const askConfirm = state.status === "confirm" && submitted === text;

  async function readFile(file: File | undefined) {
    if (!file) return;
    setFileError("");
    try {
      setText(await file.text());
    } catch {
      setFileError("Couldn't read that file.");
    }
  }

  return (
    <form action={formAction} onSubmit={() => setSubmitted(text)} className="flex flex-col gap-3 font-sans">
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full border-2 border-hsc-navy px-5 py-2 font-mono text-sm font-semibold text-hsc-navy hover:bg-hsc-navy hover:text-white">
          Choose .json file
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => readFile(e.target.files?.[0])}
            className="sr-only"
          />
        </label>
        <button
          type="button"
          onClick={() => setText(example)}
          className="font-mono text-sm text-hsc-navy hover:underline"
        >
          Use example
        </button>
        {fileError && <span className="text-sm text-hsc-pink-dark">{fileError}</span>}
      </div>
      <label htmlFor={id} className={labelClass}>
        JSON
      </label>
      <textarea
        id={id}
        name="json"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        spellCheck={false}
        placeholder={example}
        className={`${fieldClass} h-auto py-3 font-mono text-sm`}
      />
      {askConfirm && (
        <label className="flex items-start gap-3 rounded-xl border-2 border-hsc-pink/40 bg-white p-4 text-sm">
          <input type="checkbox" name="confirm" value="yes" className="mt-1" />
          <span>{state.message}</span>
        </label>
      )}
      <div>
        <button type="submit" disabled={pending || !text.trim()} className={primaryButton}>
          {pending ? "Importing…" : buttonLabel}
        </button>
      </div>
      <p className="text-xs text-hsc-ink/60">{note}</p>
      <FormResult state={state} />
    </form>
  );
}
