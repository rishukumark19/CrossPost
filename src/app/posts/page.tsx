'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { Trash2, Loader2 } from 'lucide-react';

interface PostResult {
  status: 'scheduled' | 'published' | 'failed';
  error_message: string | null;
}

interface Post {
  id: string;
  content: string;
  media_urls: string[];
  scheduled_for: string | null;
  status: string;
  results: Record<string, PostResult>;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  published: 'text-emerald-400 bg-emerald-950/40 border-emerald-900/50',
  scheduled: 'text-blue-400 bg-blue-950/40 border-blue-900/50',
  failed: 'text-red-400 bg-red-950/40 border-red-900/50',
  partial_failed: 'text-amber-400 bg-amber-950/40 border-amber-900/50',
  publishing: 'text-zinc-400 bg-zinc-900 border-zinc-800',
  draft: 'text-zinc-500 bg-zinc-900 border-zinc-800',
};

export default function PostsPage() {
  const [tab, setTab] = useState<'scheduled' | 'history'>('scheduled');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/posts').then(r => r.json()).then(d => setPosts(d.posts || [])).finally(() => setLoading(false));
  }, []);

  async function del(id: string) {
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) setPosts(p => p.filter(x => x.id !== id));
  }

  const list = posts.filter(p => tab === 'scheduled' ? p.status === 'scheduled' : p.status !== 'scheduled');

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <AppNav />
      <main className="max-w-3xl mx-auto px-5 py-10">
        <div className="flex items-center justify-between mb-7">
          <h1 className="text-lg font-semibold text-white">Posts</h1>
          <Link href="/compose" className="text-[13px] font-medium px-3.5 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 transition-colors">
            New post
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.06] mb-6 gap-5">
          {(['scheduled', 'history'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-2.5 text-sm capitalize transition-colors border-b-2 ${
                tab === t
                  ? 'border-white text-white font-medium'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {t === 'history' ? 'History' : 'Scheduled'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-zinc-600 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : list.length === 0 ? (
          <div className="py-16 text-center text-sm text-zinc-600 border border-white/[0.05] rounded-2xl">
            No posts here yet.
          </div>
        ) : (
          <div className="space-y-3">
            {list.map(post => {
              const results = Object.entries(post.results || {});
              return (
                <div key={post.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 line-clamp-2 leading-relaxed mb-2">
                        {post.content || <span className="text-zinc-600 italic">Media-only post</span>}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-medium uppercase ${STATUS_STYLES[post.status] || STATUS_STYLES.draft}`}>
                          {post.status.replace('_', ' ')}
                        </span>
                        {post.scheduled_for && (
                          <span>{new Date(post.scheduled_for).toLocaleString()}</span>
                        )}
                        {!post.scheduled_for && (
                          <span>{new Date(post.created_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    {post.status === 'scheduled' && (
                      <button onClick={() => del(post.id)} className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-white/[0.04] transition-colors" title="Cancel">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {results.length > 0 && (
                    <div className="mt-3.5 pt-3.5 border-t border-white/[0.05] flex flex-wrap gap-1.5">
                      {results.map(([accId, r]) => (
                        <span key={accId} title={r.error_message || undefined} className={`text-[11px] px-2 py-0.5 rounded border ${STATUS_STYLES[r.status] || STATUS_STYLES.draft}`}>
                          {accId.slice(0, 6)}… {r.status}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
