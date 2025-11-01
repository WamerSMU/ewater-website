export default function QRInfo() {
  return (
    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-4">QR Redemption (Coming Soon)</h1>
      <p className="text-base md:text-lg text-gray-600 mb-6">
        Buy a bottle → Scan unique QR → Server verifies → Tokens appear in your wallet.
        Fast, secure, and the blockchain stays invisible.
      </p>

      <div className="my-8 p-4 bg-blue-50 rounded-lg">
        <div className="text-center space-y-2 text-lg">
          <div>🍶 Buy Bottle</div>
          <div>↓</div>
          <div>📱 Scan QR</div>
          <div>↓</div>
          <div>✨ Get Tokens</div>
        </div>
      </div>

      <ol className="space-y-3 list-decimal list-inside text-gray-700">
        <li>Each bottle carries a one-time QR code.</li>
        <li>Your app sends the code to our server for validation (anti-fraud checks).</li>
        <li>On success, tokens are minted to your wallet—no crypto expertise required.</li>
      </ol>

      <button
        disabled
        className="mt-8 w-full sm:w-auto rounded-lg bg-gray-300 px-6 py-3 text-gray-700 cursor-not-allowed"
        aria-disabled="true"
        title="Mobile app integration coming soon"
      >
        Scan with App (soon)
      </button>
    </main>
  );
}
