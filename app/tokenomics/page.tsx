export default function Tokenomics() {
  const dist = [
    { label: 'Customer Rewards', pct: 50 },
    { label: 'Treasury', pct: 20 },
    { label: 'Marketing', pct: 15 },
    { label: 'Team & Advisors', pct: 15 },
  ];

  return (
    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-6">Tokenomics</h1>

      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">Token Distribution</h2>
        <div className="space-y-3">
          {dist.map((d) => (
            <div key={d.label}>
              <div className="flex justify-between text-sm mb-1">
                <span>{d.label}</span>
                <span className="font-semibold">{d.pct}%</span>
              </div>
              <div className="h-3 bg-gray-200 rounded">
                <div className="h-3 bg-blue-600 rounded" style={{ width: `${d.pct}%` }} aria-hidden />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4 mb-10">
        {[
          { term: '30 Days', apy: '5% APY' },
          { term: '90 Days', apy: '9% APY' },
          { term: '180 Days', apy: '14% APY' },
        ].map((t) => (
          <div key={t.term} className="rounded-xl border p-4">
            <h3 className="font-semibold">{t.term}</h3>
            <p className="text-xl text-blue-600">{t.apy}</p>
            <p className="text-gray-500 text-sm mt-1">Subject to change; final rates TBA.</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl bg-blue-50 p-4">
        <h2 className="text-2xl font-semibold mb-2">Deflationary Burn</h2>
        <p className="text-gray-700">
          A small portion of tokens are burned periodically (or on specific actions) to reduce
          supply over time—rewarding long-term holders. Final parameters will be published post-audit.
        </p>
      </section>
    </main>
  );
}
