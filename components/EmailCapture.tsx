'use client';

import { useState } from 'react';

export default function EmailCapture({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] =
    useState<'idle' | 'loading' | 'ok' | 'dup' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'loading') return;

    setStatus('loading');
    setMsg('');

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStatus('ok');
        setMsg('Thanks! You’re on the list.');
        setEmail('');
        setWebsite('');
        return;
      }

      // duplicate or validation messages from the API
      if (res.status === 400 && typeof data?.error === 'string') {
        if (data.error.toLowerCase().includes('already')) {
          setStatus('dup');
          setMsg('That email is already subscribed.');
        } else {
          setStatus('error');
          setMsg(data.error);
        }
        return;
      }

      setStatus('error');
      setMsg('Something went wrong. Please try again.');
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xl flex items-center gap-2">
      <div className="relative flex-1">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:ring-2 focus:ring-blue-500"
        />
        {/* Honeypot field (hidden) */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="absolute left-[-9999px] top-[-9999px] h-0 w-0 opacity-0"
          aria-hidden="true"
        />
      </div>

      <button
        type="submit"
        disabled={status === 'loading'}
        className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {status === 'loading' ? 'Submitting…' : 'Notify me'}
      </button>

      {msg && (
        <p
          className={`ml-2 text-sm ${
            status === 'ok'
              ? 'text-green-600'
              : status === 'dup'
              ? 'text-amber-600'
              : 'text-red-600'
          }`}
        >
          {msg}
        </p>
      )}
    </form>
  );
}
