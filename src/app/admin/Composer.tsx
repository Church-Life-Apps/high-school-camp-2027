"use client";

import { useActionState, useState } from "react";
import { sendCampaignAction, sendTestAction, type SendState } from "./actions";

const IDLE: SendState = { status: "idle", message: "" };

// Resend's free plan sends at most 100 emails per day.
const FREE_DAILY_LIMIT = 100;

function Result({ state }: { state: SendState }) {
  if (state.status === "idle") return null;
  return (
    <p
      role="status"
      className={`rounded-xl px-4 py-3 font-sans text-sm font-medium ${state.status === "success" ? "bg-hsc-royal/10 text-hsc-navy" : "bg-hsc-pink/10 text-hsc-pink-dark"}`}
    >
      {state.message}
    </p>
  );
}

export default function Composer({ activeCount }: { activeCount: number }) {
  const [testState, testAction, testPending] = useActionState(sendTestAction, IDLE);
  const [sendState, sendAction, sendPending] = useActionState(sendCampaignAction, IDLE);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [confirmText, setConfirmText] = useState("");

  const busy = testPending || sendPending;
  const ready = subject.trim() !== "" && body.trim() !== "";
  const paragraphs = body.trim() ? body.trim().split(/\n\s*\n/) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Inputs are controlled, so they survive React's automatic form reset after an action */}
      <form className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="font-mono text-xs font-medium tracking-[0.16em]">SUBJECT</span>
          <input
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={200}
            placeholder="Registration for HSC/27 is open!"
            className="h-11 rounded-xl border-2 border-hsc-ink/15 bg-white px-4 font-sans text-base focus:border-hsc-royal focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-mono text-xs font-medium tracking-[0.16em]">MESSAGE</span>
          <textarea
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={12}
            placeholder={"Hi friends,\n\nRegistration is now open…\n\nSign up here: https://…"}
            className="rounded-xl border-2 border-hsc-ink/15 bg-white px-4 py-3 font-sans text-base leading-relaxed focus:border-hsc-royal focus:outline-none"
          />
          <span className="font-sans text-xs text-hsc-ink/60">
            Plain text. Leave a blank line between paragraphs. Links become clickable. An unsubscribe link is added
            automatically.
          </span>
        </label>

        <div className="flex flex-col gap-3 rounded-xl border-2 border-hsc-ink/10 bg-white p-4">
          <button
            type="submit"
            formAction={testAction}
            disabled={busy || !ready}
            className="h-11 rounded-full border-2 border-hsc-navy font-mono text-sm font-semibold text-hsc-navy transition-colors hover:bg-hsc-navy hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {testPending ? "Sending test…" : "Send test to me"}
          </button>
          <Result state={testState} />
        </div>

        <div className="flex flex-col gap-3 rounded-xl border-2 border-hsc-pink/40 bg-white p-4">
          <p className="font-sans text-sm">
            This sends to <strong>{activeCount}</strong> confirmed subscriber{activeCount === 1 ? "" : "s"}.
            Type <strong>SEND</strong> to confirm.
          </p>
          {activeCount > FREE_DAILY_LIMIT && (
            <p className="font-sans text-sm text-hsc-pink-dark">
              Heads up: Resend&apos;s free plan sends {FREE_DAILY_LIMIT} emails a day. Upgrade the plan before sending
              to more people than that.
            </p>
          )}
          <input
            name="confirm"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
            aria-label="Type SEND to confirm"
            placeholder="SEND"
            className="h-11 rounded-xl border-2 border-hsc-ink/15 px-4 font-mono text-sm focus:border-hsc-pink focus:outline-none"
          />
          <button
            type="submit"
            formAction={sendAction}
            disabled={busy || !ready || confirmText !== "SEND" || activeCount === 0}
            className="h-11 rounded-full bg-hsc-pink font-mono text-sm font-semibold text-white transition-colors hover:bg-hsc-pink-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {sendPending ? "Sending… don't close this page" : `Send to ${activeCount} subscriber${activeCount === 1 ? "" : "s"}`}
          </button>
          <Result state={sendState} />
        </div>
      </form>

      {/* Preview */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs font-medium tracking-[0.16em]">PREVIEW</span>
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="bg-hsc-navy px-6 py-4 font-sans text-xl font-bold tracking-[0.1em] text-white">
            HSC<span className="text-hsc-pink">/27</span>
          </div>
          <div className="flex flex-col gap-4 px-6 py-6 font-sans text-base leading-relaxed">
            <p className="font-semibold">{subject || "Subject"}</p>
            {paragraphs.length === 0 ? (
              <p className="text-hsc-ink/40">Your message will appear here.</p>
            ) : (
              paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))
            )}
          </div>
        </div>
        <p className="font-sans text-xs text-hsc-ink/60">
          Replies go to your reply-to address. Each email ends with an unsubscribe link.
        </p>
      </div>
    </div>
  );
}
