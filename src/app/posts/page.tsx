'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { Trash2, Loader2, CalendarClock, CheckCircle2, AlertTriangle } from 'lucide-react';

interface PostResult {
  status: 'scheduled' | 'published' | 'failed';
  provider_post_id: string | null;
  error_message: string | null;
}

interface Post {
  id: string;
  content: string;
  media_urls: string[];
  media_type: 'text' | 'image' | 'video';
  scheduled_for: string | null;
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'partial_failed' | 'failed';
  results: Record<string, PostResult>;
  created_at: string;
}

export default function PostsPage() {
  const [tab, setTab] = useState<'scheduled' | 'history'>('scheduled');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/posts')
      .then((r) => r.json())
      .then((data) => setPosts(data.posts || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  }

  const filtered = posts.filter((p) =>
    tab === 'scheduled' ? p.status === 'scheduled' : p.status !== 'scheduled'
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNav />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Posts</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Manage your scheduled queue and review published or failed posts.
            </p>
          </div>
          <Link
            href="/compose"
            className="px-4 py-2 rounded-lg bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
          >
            + New Post
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-zinc-800 mb-6">
          <button
            onClick={() => setTab('scheduled')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === 'scheduled'
                ? 'border-white text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Scheduled
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === 'history'
                ? 'border-white text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Published / Failed
          </button>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center text-zinc-500 text-sm">
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Loading posts...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center border border-zinc-800 rounded-xl bg-zinc-900/30 text-zinc-500 text-sm">
            No {tab === 'scheduled' ? 'scheduled posts' : 'post history'} yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((post) => {
              const resultEntries = Object.entries(post.results || {});
              return (
                <div
                  key={post.id}
                  className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-zinc-100 line-clamp-2">
                        {post.content || '(Media-only post)'}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          {post.status === 'published' && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                          {post.status === 'scheduled' && (
                            <CalendarClock className="w-3.5 h-3.5 text-blue-400" />
                          )}
                          {(post.status === 'failed' || post.status === 'partial_failed') && (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span className="uppercase font-medium text-zinc-300">{post.status}</span>
                        </span>
                        {post.scheduled_for && (
                          <span>
                            Scheduled: {new Date(post.scheduled_for).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {post.status === 'scheduled' && (
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                        title="Cancel scheduled post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Per-account status badges */}
                  {resultEntries.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/80">
                      {resultEntries.map(([accountId, res]) => (
                        <span
                          key={accountId}
                          className={`text-[11px] px-2 py-0.5 rounded border ${
                            res.status === 'published'
                              ? 'border-emerald-900 bg-emerald-950/40 text-emerald-300'
                              : res.status === 'failed'
                              ? 'border-red-900 bg-red-950/40 text-red-300'
                              : 'border-zinc-700 bg-zinc-800 text-zinc-300'
                          }`}
                          title={res.error_message || undefined}
                        >
                          {accountId.slice(0, 8)}: {res.status}
                          {res.error_message ? ` (${res.error_message})` : ''}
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
