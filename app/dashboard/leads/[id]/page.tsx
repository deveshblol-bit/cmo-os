type LeadPageProps = {
  params: Promise<{ id: string }>;
};

const versions = [
  { id: "v3", label: "Version 3", active: true, source: "chat edit" },
  { id: "v2", label: "Version 2", active: false, source: "chat edit" },
  { id: "v1", label: "Version 1", active: false, source: "generated" },
];

const thread = [
  { role: "You", text: "Make this less agency-like and more founder-to-founder." },
  { role: "CMO OS", text: "Done — I tightened the observation and softened the CTA." },
  { role: "You", text: "Give me 2 sharper subject lines." },
];

export default async function LeadDetailPage({ params }: LeadPageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.22em] text-[#7DD3FC]">Lead working room</p>
        <h1 className="mt-2 text-3xl font-black tracking-[-0.04em]">Arcflow</h1>
        <p className="mt-2 text-white/60">Lead ID: {id}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.1fr_0.95fr]">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Company context</h2>
          <div className="mt-4 space-y-4 text-sm leading-6 text-white/70">
            <p><span className="font-semibold text-white">Source:</span> Hacker News</p>
            <p><span className="font-semibold text-white">Product:</span> Workflow automation for internal ops teams.</p>
            <p><span className="font-semibold text-white">Why it matters:</span> Strong product signal, but onboarding and GTM positioning look early.</p>
            <p><span className="font-semibold text-white">Suggested angle:</span> Build a tighter activation/product-led GTM layer.</p>
            <p><span className="font-semibold text-white">Score:</span> 82</p>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">Draft editor</h2>
            <button className="rounded-full bg-[#58CC02] px-4 py-2 text-sm font-black text-[#04120A]">Send</button>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {versions.map((version) => (
              <button
                key={version.id}
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  version.active
                    ? "border-[#58CC02] bg-[#12351C] text-[#86EFAC]"
                    : "border-white/10 bg-white/5 text-white/60"
                }`}
              >
                {version.label} • {version.source}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-white/70">Subject</label>
              <input
                defaultValue="quick GTM idea for Arcflow"
                className="w-full rounded-2xl border border-white/10 bg-[#0E1A2B] px-4 py-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-white/70">Body</label>
              <textarea
                defaultValue={"saw what you’re building with Arcflow — feels like there’s probably a cleaner activation / GTM layer you could ship around onboarding and conversion.\n\ni build pretty fast and could help sketch or build that if useful.\n\nhappy to send a few concrete ideas if you want."}
                className="min-h-[320px] w-full rounded-2xl border border-white/10 bg-[#0E1A2B] px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Lead chat</h2>
          <div className="mt-4 space-y-3">
            {thread.map((message, index) => (
              <div key={index} className="rounded-2xl border border-white/10 bg-[#0E1A2B] p-3 text-sm">
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-white/45">{message.role}</p>
                <p className="text-white/80">{message.text}</p>
              </div>
            ))}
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
              <button className="rounded-full bg-white text-[#08111F] px-3 py-1 font-bold">Send prompt</button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
