import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createPost } from '@/lib/social-api';

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: posts, error } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ posts: posts ?? [] });
}

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      content = '',
      youtubeTitle = null,
      mediaUrls = [],
      mediaType = 'text',
      targetAccountIds = [],
      scheduledFor = null,
    } = body as {
      content?: string;
      youtubeTitle?: string | null;
      mediaUrls?: string[];
      mediaType?: 'text' | 'image' | 'video';
      targetAccountIds?: string[];
      scheduledFor?: string | null;
    };

    if (!targetAccountIds.length) {
      return NextResponse.json({ error: 'Select at least one social account' }, { status: 400 });
    }

    if (!content.trim() && !mediaUrls.length) {
      return NextResponse.json({ error: 'Post must have text or media' }, { status: 400 });
    }

    // Verify all target accounts belong to the user
    const { data: accounts, error: accError } = await supabase
      .from('social_accounts')
      .select('id, provider_account_id')
      .eq('user_id', user.id)
      .in('id', targetAccountIds);

    if (accError || !accounts || accounts.length === 0) {
      return NextResponse.json({ error: 'Invalid target accounts' }, { status: 400 });
    }

    const providerAccountIds = accounts.map((a) => a.provider_account_id);
    const providerToLocalId = new Map(accounts.map((a) => [a.provider_account_id, a.id]));

    // Call Zernio API
    const apiRes = await createPost({
      accountIds: providerAccountIds,
      content,
      youtubeTitle,
      mediaUrls,
      scheduledFor,
    });

    // Map provider results back to local social_accounts.id
    const mappedResults: Record<string, unknown> = {};
    for (const [providerId, result] of Object.entries(apiRes.results)) {
      const localId = providerToLocalId.get(providerId) || providerId;
      mappedResults[localId] = result;
    }

    const { data: savedPost, error: insertError } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        content,
        youtube_title: youtubeTitle,
        media_urls: mediaUrls,
        media_type: mediaType,
        target_account_ids: accounts.map((a) => a.id),
        scheduled_for: scheduledFor,
        status: apiRes.overallStatus,
        results: mappedResults,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ post: savedPost }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create post';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
