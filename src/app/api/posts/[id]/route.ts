import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { deleteScheduledPost } from '@/lib/social-api';

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: post, error: fetchError } = await supabase
    .from('posts')
    .select('id, status, results')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  // Cancel on Zernio if scheduled
  if (post.status === 'scheduled' && post.results && typeof post.results === 'object') {
    const providerIds = new Set<string>();
    for (const val of Object.values(post.results as Record<string, { provider_post_id?: string }>)) {
      if (val?.provider_post_id) providerIds.add(val.provider_post_id);
    }
    await Promise.allSettled(Array.from(providerIds).map((pid) => deleteScheduledPost(pid)));
  }

  const { error: deleteError } = await supabase
    .from('posts')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
