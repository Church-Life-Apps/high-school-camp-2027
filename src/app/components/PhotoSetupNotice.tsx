/** Shown on photo pages until the photo environment variables are set. */
export default function MissingSetup({ missing }: { missing: string[] }) {
  return (
    <div className="max-w-xl rounded-xl border-2 border-hsc-pink/40 bg-white p-6 font-sans">
      <p className="font-semibold">Photo uploads aren&apos;t set up yet.</p>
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
