import Link from "next/link";
import { getDashboardStats, getPriorityLeads } from "@/lib/dashboard";

export default async function DashboardPage() {
  const [stats, recentLeads] = await Promise.all([
    getDashboardStats(),
    getPriorityLeads(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#7DD3FC]">
          Operator cockpit
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.04em]">CMO OS overview</h1>
        <p className="mt-3 max-w-2xl text-white/70">
          Research startups, diagnose GTM opportunities, refine outreach in context, and send only when you explicitly approve it.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-white/60">{stat.label}</p>
            <div className="mt-3 text-4xl font-black">{stat.value}</div>
            <p className="mt-2 text-sm text-white/50">{stat.note}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">Priority leads</h2>
            <span className="text-sm text-white/50">live from db</span>
          </div>
          <div className="space-y-4">
            {recentLeads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-6 text-sm text-white/50">
                No leads yet.
              </div>
            ) : (
              recentLeads.map((lead) => (
                <Link key={lead.id} href={`/dashboard/leads/${lead.id}`} className="block rounded-2xl border border-white/10 bg-[#0E1A2B] p-4 transition hover:border-white/20">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-lg font-bold">{lead.name}</div>
                      <p className="text-sm text-white/55">{lead.source} • {lead.status}</p>
                    </div>
                    <div className="rounded-full bg-[#12351C] px-3 py-1 text-sm font-bold text-[#86EFAC]">
                      {lead.score}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Workflow rules</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-white/70">
            <li>• source and research can be automated</li>
            <li>• email drafting can be automated</li>
            <li>• draft refinement happens in lead chat</li>
            <li>• no email leaves the system without manual Send</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
