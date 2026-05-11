import { notFound } from "next/navigation";
import { getLeadDetail } from "@/lib/dashboard";

type LeadPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LeadDetailPage({ params }: LeadPageProps) {
  const { id } = await params;
  const lead = await getLeadDetail(id);

  if (!lead) notFound();

  const research = lead.researchProfiles[0];
  const opportunity = lead.opportunities[0];
  const draft = lead.emailDrafts[0];
  const thread = lead.leadThreads[0];
  const versions = draft?.versions ?? [];

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.22em] text-[#7DD3FC]">Lead working room</p>
        <h1 className="mt-2 text-3xl font-black tracking-[-0.04em]">{lead.name}</h1>
        <p className="mt-2 text-white/60">Lead ID: {id}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.1fr_0.95fr]">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Company context</h2>
          <div className="mt-4 space-y-4 text-sm leading-6 text-white/70">
            <p><span className="font-semibold text-white">Source:</span> {lead.source}</p>
            <p><span className="font-semibold text-white">Product:</span> {research?.productSummary ?? lead.description ?? "—"}</p>
            <p><span className="font-semibold text-white">Why it matters:</span> {research?.opportunitySummary ?? opportunity?.problem ?? "—"}</p>
            <p><span className="font-semibold text-white">Suggested angle:</span> {opportunity?.proposedOffer ?? draft?.currentAngle ?? "—"}</p>
            <p><span className="font-semibold text-white">Score:</span> {opportunity?.totalScore ?? 0}</p>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">Draft editor</h2>
            <button className="rounded-full bg-[#58CC02] px-4 py-2 text-sm font-black text-[#04120A]">Send</button>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {versions.length === 0 ? (
              <span className="text-sm text-white/50">No versions yet.</span>
            ) : (
              versions.map((version) => (
                <button
                  key={version.id}
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    version.isActive
                      ? "border-[#58CC02] bg-[#12351C] text-[#86EFAC]"
                      : "border-white/10 bg-white/5 text-white/60"
                  }`}
                >
                  {new Date(version.createdAt).toLocaleDateString()} • {version.createdFrom}
                </button>
              ))
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-white/70">Subject</label>
              <input
                defaultValue={draft?.currentSubject ?? ""}
                className="w-full rounded-2xl border border-white/10 bg-[#0E1A2B] px-4 py-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-white/70">Body</label>
              <textarea
                defaultValue={draft?.currentBody ?? ""}
                className="min-h-[320px] w-full rounded-2xl border border-white/10 bg-[#0E1A2B] px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Lead chat</h2>
          <div className="mt-4 space-y-3">
            {thread?.messages.length ? (
              thread.messages.map((message) => (
                <div key={message.id} className="rounded-2xl border border-white/10 bg-[#0E1A2B] p-3 text-sm">
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-white/45">{message.role}</p>
                  <p className="text-white/80">{message.content}</p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-white/50">No chat yet.</div>
            )}
          </div>
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0E1A2B] p-3">
            <textarea
              placeholder="Make it more casual, shorter, or ask for 3 variants…"
              className="min-h-[110px] w-full bg-transparent text-sm outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button className="rounded-full border border-white/10 px-3 py-1 text-white/70">Shorter</button>
              <button className="rounded-full border border-white/10 px-3 py-1 text-white/70">More casual</button>
              <button className="rounded-full border border-white/10 px-3 py-1 text-white/70">3 variants</button>
              <button className="rounded-full bg-white px-3 py-1 font-bold text-[#08111F]">Send prompt</button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
