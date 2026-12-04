"use client";

import { useState } from "react";
import { removeSubscriberAction } from "./actions";

export type SubscriberRow = {
  id: string;
  email: string;
  status: "pending" | "active" | "unsubscribed";
  signedUp: string;
  confirmed: string;
};

const STATUS_STYLES: Record<SubscriberRow["status"], string> = {
  active: "bg-hsc-royal text-white",
  pending: "bg-hsc-cyan text-hsc-ink",
  unsubscribed: "bg-hsc-ink/10 text-hsc-ink/70",
};

export default function SubscriberTable({ rows }: { rows: SubscriberRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | SubscriberRow["status"]>("all");

  const q = query.trim().toLowerCase();
  const visible = rows.filter((r) => (status === "all" || r.status === status) && r.email.includes(q));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="subscriber-search">
          Search emails
        </label>
        <input
          id="subscriber-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search emails…"
          className="h-11 flex-1 rounded-xl border-2 border-hsc-ink/15 bg-white px-4 font-sans text-sm focus:border-hsc-royal focus:outline-none"
        />
        <label className="sr-only" htmlFor="subscriber-status">
          Filter by status
        </label>
        <select
          id="subscriber-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          className="h-11 rounded-xl border-2 border-hsc-ink/15 bg-white px-3 font-sans text-sm focus:border-hsc-royal focus:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border-2 border-hsc-ink/10 bg-white">
        <table className="w-full min-w-[640px] text-left font-sans text-sm">
          <thead className="bg-hsc-ink/5 font-mono text-xs tracking-[0.12em]">
            <tr>
              <th className="px-4 py-3 font-medium">EMAIL</th>
              <th className="px-4 py-3 font-medium">STATUS</th>
              <th className="px-4 py-3 font-medium">SIGNED UP</th>
              <th className="px-4 py-3 font-medium">CONFIRMED</th>
              <th className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-hsc-ink/10">
                <td className="px-4 py-3 break-all">{row.email}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 font-mono text-xs ${STATUS_STYLES[row.status]}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{row.signedUp}</td>
                <td className="px-4 py-3 whitespace-nowrap">{row.confirmed}</td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={removeSubscriberAction}
                    onSubmit={(e) => {
                      if (!confirm(`Remove ${row.email} from the list completely?`)) e.preventDefault();
                    }}
                  >
                    <input type="hidden" name="id" value={row.id} />
                    <button type="submit" className="font-mono text-xs text-hsc-pink-dark hover:underline">
                      Remove
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-hsc-ink/60">
                  {rows.length === 0 ? "No one has signed up yet." : "No matches."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="font-mono text-xs text-hsc-ink/60">
        Showing {visible.length} of {rows.length}
      </p>
    </div>
  );
}
