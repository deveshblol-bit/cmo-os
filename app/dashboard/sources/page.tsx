const sources = [
  { name: "Hacker News", status: "Healthy", newLeads: 18 },
  { name: "YC", status: "Healthy", newLeads: 9 },
  { name: "TechCrunch", status: "Partial", newLeads: 6 },
];

export default function SourcesPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-black tracking-[-0.04em]">Sources</h1>
      <p className="mt-2 text-white/65">Track ingestion health and discovery output.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {sources.map((source) => (
          <div key={source.name} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-lg font-bold">{source.name}</h2>
            <p className="mt-2 text-white/60">Status: {source.status}</p>
            <p className="mt-1 text-white/60">New leads: {source.newLeads}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
