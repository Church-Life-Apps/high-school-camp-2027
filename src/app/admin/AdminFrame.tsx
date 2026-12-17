import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { isAdmin } from "../../lib/admin-session";
import { missingEnv } from "../../lib/env";
import LoginForm from "./LoginForm";

const LINKS = [
  ["/admin", "Email list"],
  ["/admin/groups", "Small groups"],
  ["/admin/challenges", "SG challenges"],
  ["/admin/verses", "Verses"],
  ["/admin/activities", "Activities"],
  ["/admin/scores", "Scores"],
  ["/admin/photos", "Photos"],
] as const;

/** Page frame for the admin pages: title, admin navigation, and a streaming body. */
export function AdminFrame({ title, current, children }: { title: string; current: string; children: ReactNode }) {
  return (
    <section className="min-h-screen bg-hsc-cream px-page pt-16 pb-24 text-hsc-ink">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-10">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none">{title}</h1>
          <AdminNav current={current} />
        </div>
        {/* Reading the session cookie is request data, so it streams in behind Suspense */}
        <Suspense fallback={<p className="font-sans">Loading…</p>}>{children}</Suspense>
      </div>
    </section>
  );
}

export function AdminNav({ current }: { current: string }) {
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-2 font-mono text-sm font-semibold">
      {LINKS.map(([href, label]) => (
        <a
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className={`rounded-full border-2 px-4 py-1.5 ${
            href === current
              ? "border-hsc-navy bg-hsc-navy text-white"
              : "border-hsc-navy/30 text-hsc-navy hover:border-hsc-navy"
          }`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

/**
 * Returns what to show instead of the page (setup notice or login form), or
 * null when the visitor is a signed-in admin.
 */
export async function adminGate(): Promise<ReactNode | null> {
  // Always run per request, so the env check and session read never get baked in at build time
  await connection();
  const missing = missingEnv();
  if (missing.length > 0) {
    return (
      <Notice title="Setup isn't finished.">
        Add these environment variables (see <code>.env.example</code>), then restart the server:{" "}
        <span className="font-mono">{missing.join(", ")}</span>
      </Notice>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  return null;
}

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-xl rounded-xl border-2 border-hsc-pink/40 bg-white p-6 font-sans">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm">{children}</p>
    </div>
  );
}

/** Shown when the camp tables can't be read, usually because db:setup hasn't been re-run. */
export function DbSetupNotice() {
  return (
    <Notice title="Couldn't load the camp data.">
      If this feature was just added, run <code>npm run db:setup</code> to create the new tables, then reload.
    </Notice>
  );
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-mono text-sm font-semibold tracking-[0.16em]">{title}</h2>
        {aside}
      </div>
      {children}
    </div>
  );
}
