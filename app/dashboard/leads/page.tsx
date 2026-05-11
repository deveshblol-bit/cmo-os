import Link from "next/link";
import { getLeads } from "@/lib/dashboard";

export default async function LeadsPage() {
  const leads = await getLeads();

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
            {leads.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-white/50" colSpan={5}>No leads yet.</td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id} className="border-t border-white/10">
                  <td className="px-4 py-4 font-semibold">
                    <Link href={`/dashboard/leads/${lead.id}`} className="transition hover:text-[#7DD3FC]">
                      {lead.name}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-white/65">{lead.source}</td>
                  <td className="px-4 py-4 text-white/65">{lead.category ?? "—"}</td>
                  <td className="px-4 py-4">{lead.opportunities[0]?.totalScore ?? 0}</td>
                  <td className="px-4 py-4 text-white/80">{lead.companyStatus}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
