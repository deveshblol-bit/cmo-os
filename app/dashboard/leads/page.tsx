const leads = [
  { name: "Arcflow", source: "HN", category: "AI infra", score: 82, status: "Drafted" },
  { name: "SignalDesk", source: "YC", category: "B2B SaaS", score: 77, status: "Qualified" },
  { name: "PulseKit", source: "TechCrunch", category: "Health", score: 74, status: "Review needed" },
];

export default function LeadsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-[-0.04em]">Leads</h1>
          <p className="mt-2 text-white/65">Discovered startups, scored and ready for research/review.</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-white/5 text-white/50">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.name} className="border-t border-white/10">
                <td className="px-4 py-4 font-semibold">{lead.name}</td>
                <td className="px-4 py-4 text-white/65">{lead.source}</td>
                <td className="px-4 py-4 text-white/65">{lead.category}</td>
                <td className="px-4 py-4">{lead.score}</td>
                <td className="px-4 py-4 text-white/80">{lead.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
