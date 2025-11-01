import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { unstable_noStore as noStore } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import crypto from 'crypto';

export const runtime = 'nodejs';

const emailSchema = z.string().email();

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, '1 m'),
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function POST(request: Request) {
  noStore();

  // Safe JSON parsing
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // IP (Vercel first, then common proxy header)
  const rawIp =
    headers().get('x-real-ip') ??
    headers().get('x-forwarded-for')?.split(',')[0] ??
    'unknown';
  const ip = rawIp.trim();

  // Validate + normalize email
  const emailResult = emailSchema.safeParse(body.email);
  if (!emailResult.success) {
    return NextResponse.json(
      { error: 'Please enter a valid email address' },
      { status: 400 }
    );
  }
  const email = emailResult.data.trim().toLowerCase();

  // Composite rate limit (IP + email)
  const { success, limit, reset, remaining } = await ratelimit.limit(
    `${ip}:${email}`
  );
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

  // Honeypot
  if (body.website) {
    const emailHash = crypto.createHash('sha256').update(email).digest('hex').slice(0, 10);
    console.info('subscribe_honeypot_triggered', { emailHash, ip });
    return NextResponse.json({ success: true });
  }

  const ua = headers().get('user-agent') || 'unknown';
  const emailHash = crypto.createHash('sha256').update(email).digest('hex').slice(0, 10);
  console.info('subscribe_attempt', { emailHash, ip, ua: ua.slice(0, 50) });

  // Insert into Supabase
  const { error } = await supabase.from('email_subscribers').insert([
    {
      email,
      ip_address: ip,
      user_agent: ua,
      source: 'landing_page',
      created_via: 'web',
    },
  ]);

  if (error && /(duplicate key|23505|already exists)/i.test(error.message ?? '')) {
    return NextResponse.json(
      { error: 'This email is already subscribed' },
      { status: 400 }
    );
  }
  if (error) {
    console.error('supabase_insert_error', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }

  console.info('subscribe_success', { emailHash });
  return NextResponse.json({ success: true });
}
