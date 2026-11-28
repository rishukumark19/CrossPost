import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { getConnectUrl, type SocialPlatform } from '@/lib/social-api';

const VALID_PLATFORMS: SocialPlatform[] = ['instagram', 'youtube', 'x', 'facebook'];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform') as SocialPlatform | null;

    if (!platform || !VALID_PLATFORMS.includes(platform)) {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Enforce plan account limit
    const [{ data: profile }, { count }] = await Promise.all([
      supabase.from('profiles').select('max_accounts, plan_tier').eq('id', user.id).single(),
      supabase
        .from('social_accounts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_active', true),
    ]);

    const maxAccounts = profile?.max_accounts ?? 2;
    const currentCount = count ?? 0;

    if (currentCount >= maxAccounts) {
      return NextResponse.json(
        {
          error: `Account limit reached (${currentCount}/${maxAccounts}). Upgrade your plan to connect more accounts.`,
          code: 'ACCOUNT_LIMIT_REACHED',
        },
        { status: 403 }
      );
    }

    // Create short-lived one-time state token
    const stateToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error: stateError } = await supabase.from('oauth_states').insert({
      user_id: user.id,
      state_token: stateToken,
      platform,
      expires_at: expiresAt,
    });

    if (stateError) {
      return NextResponse.json({ error: 'Failed to initialize OAuth state' }, { status: 500 });
    }

    const url = await getConnectUrl(platform, stateToken);
    return NextResponse.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to start OAuth flow';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
