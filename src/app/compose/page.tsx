'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { createClient } from '@/lib/supabase/client';
import { X, Upload, Loader2, AlertCircle } from 'lucide-react';

type Platform = 'instagram' | 'youtube' | 'x' | 'facebook';

interface SocialAccount {
  id: string;
  platform: Platform;
  account_name: string;
  account_handle: string | null;
  avatar_url: string | null;
}

export default function ComposePage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video'>('text');
  const [uploading, setUploading] = useState(false);
  const [scheduled, setScheduled] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/social/accounts').then(r => r.json()).then(d => {
      if (d.accounts) setAccounts(d.accounts);
    });
  }, []);

  function toggle(id: string) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 45 * 1024 * 1024) { setError('File must be under 45 MB.'); return; }
    setUploading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not signed in');
      const ext = file.name.split('.').pop() || 'bin';
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: err } = await supabase.storage.from('post-media').upload(path, file);
      if (err) throw err;
      const { data } = supabase.storage.from('post-media').getPublicUrl(path);
      setMediaUrl(data.publicUrl);
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected.length) { setError('Select at least one account.'); return; }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          youtubeTitle: ytTitle || null,
          mediaUrls: mediaUrl ? [mediaUrl] : [],
          mediaType,
          targetAccountIds: selected,
          scheduledFor: scheduled ? new Date(scheduled).toISOString() : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      router.push('/posts');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to post');
      setSubmitting(false);
    }
  }

  const hasX = accounts.filter(a => selected.includes(a.id)).some(a => a.platform === 'x');
  const hasYT = accounts.filter(a => selected.includes(a.id)).some(a => a.platform === 'youtube');

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <AppNav />
      <main className="max-w-2xl mx-auto px-5 py-10">
        <h1 className="text-lg font-semibold text-white mb-7">New post</h1>

        {error && (
          <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl border border-red-900/50 bg-red-950/20 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}

        {accounts.length === 0 ? (
          <div className="text-center py-12 text-sm text-zinc-500">
            No accounts connected.{' '}
            <Link href="/accounts" className="text-zinc-200 underline underline-offset-2">Connect one first.</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Account selector */}
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-2.5">Post to</p>
              <div className="flex flex-wrap gap-2">
                {accounts.map(acc => {
                  const on = selected.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggle(acc.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[13px] font-medium transition-colors ${
                        on
                          ? 'border-white/30 bg-white/[0.1] text-white'
                          : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <span className="text-[10px] uppercase opacity-60">{acc.platform}</span>
                      {acc.account_handle ? `@${acc.account_handle}` : acc.account_name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* YT title */}
            {hasYT && (
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-2">YouTube title</p>
                <input
                  type="text"
                  value={ytTitle}
                  onChange={e => setYtTitle(e.target.value)}
                  placeholder="Title for YouTube Shorts"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/20 transition-colors"
                />
              </div>
            )}

            {/* Caption */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-zinc-500">Caption</p>
                {hasX && (
                  <span className={`text-xs ${content.length > 280 ? 'text-red-400' : 'text-zinc-600'}`}>
                    {content.length}/280 for X
                  </span>
                )}
              </div>
              <textarea
                rows={5}
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write your caption..."
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/20 transition-colors resize-none"
              />
            </div>

            {/* Media */}
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-2">Media <span className="text-zinc-700 font-normal">— optional, max 45 MB</span></p>
              {mediaUrl ? (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/[0.08] bg-white/[0.03]">
                  <span className="text-xs text-zinc-400 uppercase font-medium">{mediaType}</span>
                  <span className="text-xs text-zinc-500 flex-1 truncate">{mediaUrl}</span>
                  <button type="button" onClick={() => { setMediaUrl(null); setMediaType('text'); }} className="text-zinc-600 hover:text-zinc-300 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 py-7 rounded-xl border border-dashed border-white/[0.1] bg-white/[0.02] hover:bg-white/[0.04] cursor-pointer transition-colors text-sm text-zinc-600">
                  {uploading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                    : <><Upload className="w-4 h-4" /> Click to upload</>
                  }
                  <input type="file" accept="image/*,video/*" onChange={handleUpload} disabled={uploading} className="hidden" />
                </label>
              )}
            </div>

            {/* Schedule & submit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-2">Schedule <span className="text-zinc-700 font-normal">— leave empty to post now</span></p>
                <input
                  type="datetime-local"
                  value={scheduled}
                  onChange={e => setScheduled(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-zinc-300 focus:outline-none focus:border-white/20 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || uploading}
                className="sm:self-end flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {scheduled ? 'Schedule post' : 'Publish now'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
