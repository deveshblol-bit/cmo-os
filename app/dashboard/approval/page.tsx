const queue = [
  { company: "Arcflow", why: "recent launch + weak onboarding signal", angle: "activation tooling" },
  { company: "PulseKit", why: "new product momentum", angle: "GTM microsite + onboarding" },
];

export default function ApprovalPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-black tracking-[-0.04em]">Approval queue</h1>
      <p className="mt-2 text-white/65">Nothing sends until you review it here.</p>

      <div className="mt-6 space-y-4">
        {queue.map((item) => (
          <div key={item.company} className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">{item.company}</h2>
                <p className="mt-2 text-sm text-white/60">Why now: {item.why}</p>
                <p className="mt-1 text-sm text-white/60">Offer angle: {item.angle}</p>
              </div>
              <div className="flex gap-2 text-sm">
                <button className="rounded-full border border-white/15 px-4 py-2 text-white/80">Open editor</button>
                <button className="rounded-full bg-[#58CC02] px-4 py-2 font-bold text-[#04120A]">Approve</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
