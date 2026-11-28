import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [{ data: accounts, error: accError }, { data: profile }] = await Promise.all([
    supabase
      .from('social_accounts')
      .select('id, platform, provider_account_id, account_name, account_handle, avatar_url, is_active, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('plan_tier, max_accounts, subscription_status')
      .eq('id', user.id)
      .single(),
  ]);

  if (accError) {
    return NextResponse.json({ error: accError.message }, { status: 500 });
  }

  return NextResponse.json({
    accounts: accounts ?? [],
    profile: profile ?? { plan_tier: 'free', max_accounts: 2, subscription_status: 'active' },
  });
}
