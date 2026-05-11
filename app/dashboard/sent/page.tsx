const sent = [
  { company: "LatticeFlow", contact: "founder@latticeflow.ai", state: "Sent" },
  { company: "NovaDesk", contact: "hello@novadesk.com", state: "Delivered" },
];

export default function SentPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-black tracking-[-0.04em]">Sent</h1>
      <p className="mt-2 text-white/65">Manual sends and provider status history.</p>

      <div className="mt-6 space-y-4">
        {sent.map((item) => (
          <div key={item.company} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-bold">{item.company}</h2>
                <p className="text-sm text-white/60">{item.contact}</p>
              </div>
              <span className="rounded-full bg-[#12351C] px-3 py-1 text-sm font-bold text-[#86EFAC]">{item.state}</span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
