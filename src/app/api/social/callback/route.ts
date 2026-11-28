import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAndExchangeCallback, type SocialPlatform } from '@/lib/social-api';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const stateToken = searchParams.get('state');
  const code = searchParams.get('code');
  const accountId = searchParams.get('accountId') || searchParams.get('account_id');
  const errorParam = searchParams.get('error');

  if (errorParam) {
    return NextResponse.redirect(`${origin}/accounts?error=${encodeURIComponent(errorParam)}`);
  }

  if (!stateToken) {
    return NextResponse.redirect(`${origin}/accounts?error=missing_state`);
  }

  try {
    const admin = createAdminClient();

    // Look up and consume one-time state token
    const { data: stateRow, error: stateError } = await admin
      .from('oauth_states')
      .select('id, user_id, platform, expires_at')
      .eq('state_token', stateToken)
      .single();

    if (stateError || !stateRow) {
      return NextResponse.redirect(`${origin}/accounts?error=invalid_state`);
    }

    // Delete state immediately (one-time use)
    await admin.from('oauth_states').delete().eq('id', stateRow.id);

    if (new Date(stateRow.expires_at).getTime() < Date.now()) {
      return NextResponse.redirect(`${origin}/accounts?error=state_expired`);
    }

    const account = await verifyAndExchangeCallback({
      code,
      accountId,
      platform: stateRow.platform as SocialPlatform,
    });

    const { error: upsertError } = await admin.from('social_accounts').upsert(
      {
        user_id: stateRow.user_id,
        platform: account.platform,
        provider_account_id: account.providerAccountId,
        account_name: account.accountName,
        account_handle: account.accountHandle,
        avatar_url: account.avatarUrl,
        is_active: true,
      },
      { onConflict: 'provider_account_id' }
    );

    if (upsertError) {
      return NextResponse.redirect(`${origin}/accounts?error=save_failed`);
    }

    return NextResponse.redirect(`${origin}/accounts?connected=${account.platform}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'callback_failed';
    return NextResponse.redirect(`${origin}/accounts?error=${encodeURIComponent(msg)}`);
  }
}
