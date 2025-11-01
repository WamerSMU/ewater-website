import EmailCapture from '@/components/EmailCapture';

export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="px-6 py-16 sm:py-24 bg-gradient-to-b from-white to-blue-50">
        <div className="mx-auto max-w-4xl text-center space-y-6">
          <h1 className="text-3xl sm:text-5xl font-bold">
            EWater — Super-Charged Electron Enriched Water
          </h1>
          <p className="text-gray-600">
            Get launch updates, token airdrops, and early access to QR rewards.
          </p>
          <div className="flex justify-center">
            <EmailCapture />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 py-12 sm:grid-cols-3">
        <a href="/qr" className="rounded-2xl border p-6 hover:shadow">QR Rewards</a>
        <a href="/tokenomics" className="rounded-2xl border p-6 hover:shadow">Tokenomics</a>
        <a href="/water" className="rounded-2xl border p-6 hover:shadow">The Water</a>
      </section>
    </main>
  );
}
