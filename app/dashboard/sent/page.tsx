import { getSentDrafts } from "@/lib/dashboard";

export default async function SentPage() {
  const sent = await getSentDrafts();

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-black tracking-[-0.04em]">Sent</h1>
      <p className="mt-2 text-white/65">Manual sends and provider status history.</p>

      <div className="mt-6 space-y-4">
        {sent.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-5 text-sm text-white/50">
            No sent drafts yet.
          </div>
        ) : (
          sent.map((item) => (
            <div key={item.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold">{item.company.name}</h2>
                  <p className="text-sm text-white/60">{item.contact?.email ?? "no contact"}</p>
                </div>
                <span className="rounded-full bg-[#12351C] px-3 py-1 text-sm font-bold text-[#86EFAC]">{item.draftStatus}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
