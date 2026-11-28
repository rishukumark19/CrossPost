import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';

const PLAN_LIMITS: Record<'free' | 'starter' | 'pro', number> = {
  free: 2,
  starter: 10,
  pro: 30,
};

function verifyRazorpaySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const secret = process.env.BILLING_WEBHOOK_SECRET;
  const rawBody = await request.text();

  if (secret) {
    const sig = request.headers.get('x-razorpay-signature');
    if (!verifyRazorpaySignature(rawBody, sig, secret)) {
      return NextResponse.json({ error: 'Invalid billing signature' }, { status: 401 });
    }
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event = typeof body.event === 'string' ? body.event : '';
  const payload = (body.payload || {}) as Record<string, Record<string, Record<string, unknown>>>;
  const entity = payload.subscription?.entity || payload.payment?.entity || {};
  const notes = (entity.notes || {}) as Record<string, string>;

  const userId = notes.user_id;
  const planTier = (notes.plan_tier as 'free' | 'starter' | 'pro') || 'starter';

  if (!userId) {
    return NextResponse.json({ ignored: true });
  }

  const admin = createAdminClient();

  if (event === 'subscription.activated' || event === 'subscription.charged' || event === 'payment.captured') {
    await admin
      .from('profiles')
      .update({
        plan_tier: planTier,
        max_accounts: PLAN_LIMITS[planTier] ?? 10,
        subscription_status: 'active',
        billing_customer_id: typeof entity.customer_id === 'string' ? entity.customer_id : null,
      })
      .eq('id', userId);
  } else if (event === 'subscription.cancelled' || event === 'subscription.halted') {
    await admin
      .from('profiles')
      .update({
        plan_tier: 'free',
        max_accounts: PLAN_LIMITS.free,
        subscription_status: 'cancelled',
      })
      .eq('id', userId);
  }

  return NextResponse.json({ ok: true });
}
