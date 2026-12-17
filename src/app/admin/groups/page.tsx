import type { Metadata } from "next";
import { listGroups } from "../../../lib/camp";
import { AdminFrame, adminGate, DbSetupNotice, Section } from "../AdminFrame";
import { importGroupsAction } from "../camp-actions";
import JsonImport from "../JsonImport";

export const metadata: Metadata = {
  title: "Small groups · Admin · HSC/27",
  robots: { index: false, follow: false },
};

const EXAMPLE = JSON.stringify(
  {
    groups: [
      { name: "Eagles", leader: "Sam Lee", members: ["Ana Park", "Ben Cho", "Caleb Wu"] },
      { name: "Hawks", leader: "Jo Kim", members: ["Dana Liu", "Eli Song"] },
    ],
  },
  null,
  2,
);

export default function GroupsPage() {
  return (
    <AdminFrame title="SMALL GROUPS" current="/admin/groups">
      <GroupsContent />
    </AdminFrame>
  );
}

async function GroupsContent() {
  const gate = await adminGate();
  if (gate) return gate;

  const groups = await listGroups().catch((error) => {
    console.error("small groups page load failed:", error);
    return null;
  });
  if (!groups) return <DbSetupNotice />;
  const memberCount = groups.reduce((n, g) => n + g.members.length, 0);

  return (
    <div className="flex flex-col gap-14">
      <Section
        title={groups.length > 0 ? `${groups.length} GROUPS · ${memberCount} MEMBERS` : "GROUPS"}
      >
        {groups.length === 0 ? (
          <p className="font-sans text-sm text-hsc-ink/60">No groups yet. Import them below.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map((g) => (
              <li key={g.id} className="rounded-xl bg-white p-4 font-sans text-sm">
                <p className="font-semibold">{g.name}</p>
                <p className="font-mono text-xs text-hsc-ink/60">
                  {g.id}
                  {g.leader ? ` · ${g.leader}` : ""}
                </p>
                <ul className="mt-3 flex flex-col gap-1">
                  {g.members.map((m) => (
                    <li key={m.id} className="flex justify-between gap-2">
                      <span className="truncate">{m.name}</span>
                      <span className="font-mono text-xs text-hsc-ink/60">
                        {m.verses} verse{m.verses === 1 ? "" : "s"}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="IMPORT SMALL GROUPS">
        <JsonImport id="groups-json" action={importGroupsAction} example={EXAMPLE} buttonLabel="Import groups" />
      </Section>
    </div>
  );
}
