import { getSourceSummary } from "@/lib/dashboard";

export default async function SourcesPage() {
  const sources = await getSourceSummary();

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-black tracking-[-0.04em]">Sources</h1>
      <p className="mt-2 text-white/65">Track ingestion health and discovery output.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {sources.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-5 text-sm text-white/50">
            No source runs yet.
          </div>
        ) : (
          sources.map((source) => (
            <div key={source.name} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-lg font-bold">{source.name}</h2>
              <p className="mt-2 text-white/60">Status: {source.status}</p>
              <p className="mt-1 text-white/60">Run count: {source.newLeads}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
