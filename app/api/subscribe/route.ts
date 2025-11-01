import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import crypto from 'crypto';

export const runtime = 'nodejs';

const emailSchema = z.string().email();

// Only enable Upstash if env vars exist (so local dev works without it)
const hasUpstash = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);
const ratelimit = hasUpstash
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(5, '1 m'),
    })
  : null;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(request: Request) {
  noStore();

  try {
    // ✅ Next 16-safe: use request.headers (no async headers() call)
    const h = request.headers;

    // Safe JSON parsing
    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    // IP + UA
    const ipRaw =
      h.get('x-real-ip') ??
      h.get('x-forwarded-for')?.split(',')[0] ??
      'unknown';
    const ip = ipRaw.trim();
    const userAgent = h.get('user-agent') ?? 'unknown';

    // Validate email
    const emailResult = emailSchema.safeParse(body.email);
    if (!emailResult.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }
    const emailNormalized = emailResult.data.trim().toLowerCase();

    // Rate limit (skipped locally if Upstash not configured)
    if (ratelimit) {
      const key = `${ip}:${emailNormalized}`;
      const { success, limit, reset, remaining } = await ratelimit.limit(key);
      if (!success) {
        const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
        return NextResponse.json(
          { error: 'Too many requests. Please try again later.' },
          {
            status: 429,
            headers: {
              'X-RateLimit-Limit': String(limit),
              'X-RateLimit-Remaining': String(remaining),
              'X-RateLimit-Reset': new Date(reset).toISOString(),
              'Retry-After': String(retryAfter),
            },
          }
        );
      }
    } else {
      console.warn('Rate limit skipped: Upstash env not set (local dev)');
    }

    // Honeypot
    if (body.website) {
      const hash = crypto
        .createHash('sha256')
        .update(emailNormalized)
        .digest('hex')
        .slice(0, 10);
      console.info('subscribe_honeypot_triggered', { emailHash: hash, ip });
      return NextResponse.json({ success: true });
    }

    // Log attempt without PII
    const emailHash = crypto
      .createHash('sha256')
      .update(emailNormalized)
      .digest('hex')
      .slice(0, 10);
    console.info('subscribe_attempt', {
      emailHash,
      ip,
      ua: userAgent.slice(0, 50),
    });

    // Insert
    const { error } = await supabase.from('email_subscribers').insert([
      {
        email: emailNormalized,
        ip_address: ip,
        user_agent: userAgent,
        source: 'landing_page',
        created_via: 'web',
      },
    ]);

    if (error && /(duplicate key|23505|already exists)/i.test(error.message || '')) {
      return NextResponse.json(
        { error: 'This email is already subscribed' },
        { status: 400 }
      );
    }
    if (error) throw error;

    console.info('subscribe_success', { emailHash });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('subscribe_error', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
