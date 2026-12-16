import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { isAdmin } from "../../lib/admin-session";
import { missingEnv } from "../../lib/env";
import { listCampaigns, listSubscribers } from "../../lib/subscribers";
import Composer from "./Composer";
import LoginForm from "./LoginForm";
import SubscriberTable, { type SubscriberRow } from "./SubscriberTable";
import { adminScores } from "../../lib/leaderboard";
import { logout, removeScoreAction } from "./actions";

// Hidden page: not linked anywhere, and kept out of search engines.
export const metadata: Metadata = {
  title: "Admin · HSC/27",
  robots: { index: false, follow: false },
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "America/New_York",
});
const formatDate = (d: Date | null) => (d ? dateFormat.format(d) : "—");

export default function AdminPage() {
  return (
    <section className="min-h-screen bg-hsc-cream px-page pt-16 pb-24 text-hsc-ink">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-10">
        <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none">EMAIL LIST</h1>
        {/* Reading the session cookie is request data, so it streams in behind Suspense */}
        <Suspense fallback={<p className="font-sans">Loading…</p>}>
          <AdminContent />
        </Suspense>
      </div>
    </section>
  );
}

async function AdminContent() {
  // Always run per request, so the env check and session read never get baked in at build time
  await connection();
  const missing = missingEnv();
  if (missing.length > 0) {
    return (
      <div className="max-w-xl rounded-xl border-2 border-hsc-pink/40 bg-white p-6 font-sans">
        <p className="font-semibold">Setup isn&apos;t finished.</p>
        <p className="mt-2 text-sm">
          Add these environment variables (see <code>.env.example</code>), then restart the server:
        </p>
        <ul className="mt-3 list-disc pl-5 font-mono text-sm">
          {missing.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (!(await isAdmin())) return <LoginForm />;

  const [subscribers, campaigns, scores] = await Promise.all([
    listSubscribers(),
    listCampaigns(),
    // null if the scores table doesn't exist yet
    adminScores().catch(() => null),
  ]);
  const counts = {
    active: subscribers.filter((s) => s.status === "active").length,
    pending: subscribers.filter((s) => s.status === "pending").length,
    unsubscribed: subscribers.filter((s) => s.status === "unsubscribed").length,
  };
  const rows: SubscriberRow[] = subscribers.map((s) => ({
    id: s.id,
    email: s.email,
    status: s.status,
    signedUp: formatDate(s.created_at),
    confirmed: formatDate(s.confirmed_at),
  }));

  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-wrap items-center gap-3">
        {[
          ["Confirmed", counts.active],
          ["Waiting to confirm", counts.pending],
          ["Unsubscribed", counts.unsubscribed],
        ].map(([label, value]) => (
          <div key={label} className="min-w-40 rounded-xl bg-white px-5 py-4">
            <p className="font-display text-3xl">{value}</p>
            <p className="mt-1 font-mono text-xs tracking-[0.12em]">{String(label).toUpperCase()}</p>
          </div>
        ))}
        <div className="ml-auto flex gap-3">
          <a
            href="/admin/photos"
            className="rounded-full border-2 border-hsc-navy px-5 py-2 font-mono text-sm font-semibold text-hsc-navy hover:bg-hsc-navy hover:text-white"
          >
            Photos
          </a>
          <a
            href="/admin/export"
            className="rounded-full border-2 border-hsc-navy px-5 py-2 font-mono text-sm font-semibold text-hsc-navy hover:bg-hsc-navy hover:text-white"
          >
            Export CSV
          </a>
          <form action={logout}>
            <button type="submit" className="rounded-full px-5 py-2 font-mono text-sm font-semibold hover:bg-hsc-ink/10">
              Sign out
            </button>
          </form>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">SEND AN UPDATE</h2>
        <Composer activeCount={counts.active} />
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">SUBSCRIBERS</h2>
        <SubscriberTable rows={rows} />
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">SENT EMAILS</h2>
        {campaigns.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">Nothing sent yet.</p>
        ) : (
          <ul className="divide-y divide-hsc-ink/10 rounded-xl bg-white font-sans text-sm">
            {campaigns.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <span className="font-medium">{c.subject}</span>
                <span className="text-hsc-ink/60">
                  {formatDate(c.sent_at)} · {c.recipient_count} sent
                  {c.failed_count > 0 ? ` · ${c.failed_count} failed` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">GAME LEADERBOARD</h2>
        {scores === null ? (
          <p className="font-sans text-sm text-hsc-ink/60">
            Couldn&apos;t load scores. If the game was just added, run <code>npm run db:setup</code> again to
            create the scores table.
          </p>
        ) : scores.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">No scores yet.</p>
        ) : (
          <ol className="divide-y divide-hsc-ink/10 rounded-xl bg-white font-sans text-sm">
            {scores.map((s, i) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                <span className="w-6 font-mono text-xs text-hsc-ink/60">{i + 1}</span>
                <span className="min-w-0 flex-1 font-medium break-all">{s.name}</span>
                <span className="font-mono tabular-nums">{s.score.toLocaleString("en-US")}</span>
                <span className="text-hsc-ink/60">
                  {s.lines} lines · {formatDate(new Date(s.date))}
                </span>
                <form action={removeScoreAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className="font-mono text-xs text-hsc-pink-dark hover:underline">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
