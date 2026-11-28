import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { parseWebhookPayload, type PerAccountPostResult } from '@/lib/social-api';

function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

function extractStoragePath(publicUrl: string): string | null {
  const marker = '/storage/v1/object/public/post-media/';
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

export async function POST(request: Request) {
  const secret = process.env.SOCIAL_WEBHOOK_SECRET;
  const rawBody = await request.text();

  if (secret) {
    const sig = request.headers.get('x-zernio-signature') || request.headers.get('x-webhook-signature');
    if (!verifySignature(rawBody, sig, secret)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event = parseWebhookPayload(payload);
  if (!event) {
    return NextResponse.json({ ignored: true });
  }

  const admin = createAdminClient();

  // Find local social_account by provider_account_id
  const { data: account } = await admin
    .from('social_accounts')
    .select('id, user_id')
    .eq('provider_account_id', event.providerAccountId)
    .single();

  if (!account) {
    return NextResponse.json({ ignored: true });
  }

  // Find matching post containing this target account
  const { data: posts } = await admin
    .from('posts')
    .select('id, results, media_urls')
    .eq('user_id', account.user_id)
    .contains('target_account_ids', [account.id])
    .order('created_at', { ascending: false })
    .limit(10);

  const matchingPost = posts?.find((p) => {
    const res = (p.results || {}) as Record<string, PerAccountPostResult>;
    return res[account.id]?.provider_post_id === event.providerPostId || Boolean(res[account.id]);
  });

  if (!matchingPost) {
    return NextResponse.json({ ignored: true });
  }

  const updatedResults: Record<string, PerAccountPostResult> = {
    ...((matchingPost.results || {}) as Record<string, PerAccountPostResult>),
    [account.id]: {
      status: event.status,
      provider_post_id: event.providerPostId,
      error_message: event.errorMessage,
    },
  };

  const statuses = Object.values(updatedResults).map((r) => r.status);
  const allPublished = statuses.every((s) => s === 'published');
  const allFailed = statuses.every((s) => s === 'failed');
  const hasFailed = statuses.includes('failed');

  let overallStatus: 'scheduled' | 'published' | 'partial_failed' | 'failed' = 'scheduled';
  if (allPublished) overallStatus = 'published';
  else if (allFailed) overallStatus = 'failed';
  else if (hasFailed) overallStatus = 'partial_failed';

  await admin
    .from('posts')
    .update({ status: overallStatus, results: updatedResults })
    .eq('id', matchingPost.id);

  // Auto-cleanup media from Supabase Storage once all targets are published
  if (allPublished && Array.isArray(matchingPost.media_urls) && matchingPost.media_urls.length > 0) {
    const paths = matchingPost.media_urls
      .map((u) => (typeof u === 'string' ? extractStoragePath(u) : null))
      .filter((p): p is string => Boolean(p));

    if (paths.length > 0) {
      await admin.storage.from('post-media').remove(paths);
    }
  }

  return NextResponse.json({ ok: true });
}
