import { isAdmin } from "../../../lib/admin-session";
import { listSubscribers } from "../../../lib/subscribers";

function csvCell(value: string) {
  // Quote every cell, and stop spreadsheet apps from running formulas
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });

  const rows = await listSubscribers();
  const lines = [
    ["email", "status", "signed_up", "confirmed", "unsubscribed"],
    ...rows.map((r) => [
      r.email,
      r.status,
      r.created_at.toISOString(),
      r.confirmed_at?.toISOString() ?? "",
      r.unsubscribed_at?.toISOString() ?? "",
    ]),
  ];
  const csv = lines.map((line) => line.map(csvCell).join(",")).join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hsc-email-list-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
