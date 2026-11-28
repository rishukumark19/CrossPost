'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { createClient } from '@/lib/supabase/client';
import { Upload, Send, Calendar, Loader2, X, AlertCircle } from 'lucide-react';

type Platform = 'instagram' | 'youtube' | 'x' | 'facebook';

interface SocialAccount {
  id: string;
  platform: Platform;
  account_name: string;
  account_handle: string | null;
  avatar_url: string | null;
}

const MAX_FILE_BYTES = 45 * 1024 * 1024; // 45 MB

export default function ComposePage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video'>('text');
  const [uploading, setUploading] = useState(false);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/social/accounts')
      .then((r) => r.json())
      .then((data) => {
        if (data.accounts) setAccounts(data.accounts);
      })
      .catch(() => {});
  }, []);

  function toggleAccount(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds the 45 MB limit.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error('Not authenticated');

      const ext = file.name.split('.').pop() || 'bin';
      const path = `${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('post-media')
        .upload(path, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('post-media').getPublicUrl(path);
      setMediaUrl(urlData.publicUrl);
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedIds.length) {
      setError('Select at least one account to post to.');
      return;
    }

    if (scheduleMode && !scheduledFor) {
      setError('Pick a date and time to schedule.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          youtubeTitle: youtubeTitle.trim() || null,
          mediaUrls: mediaUrl ? [mediaUrl] : [],
          mediaType,
          targetAccountIds: selectedIds,
          scheduledFor: scheduleMode ? new Date(scheduledFor).toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish post');

      router.push('/posts');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish');
      setSubmitting(false);
    }
  }

  const selectedAccounts = accounts.filter((a) => selectedIds.includes(a.id));
  const hasX = selectedAccounts.some((a) => a.platform === 'x');
  const hasYouTube = selectedAccounts.some((a) => a.platform === 'youtube');
  const xOverLimit = hasX && content.length > 280;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNav />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight mb-1">Create Post</h1>
        <p className="text-sm text-zinc-400 mb-6">
          Select your channels, write once, and publish or schedule everywhere.
        </p>

        {error && (
          <div className="mb-6 p-3.5 rounded-lg border border-red-900 bg-red-950/40 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Target Accounts ({selectedIds.length} selected)
              </label>
              <Link href="/accounts" className="text-xs text-zinc-400 hover:text-white">
                + Manage accounts
              </Link>
            </div>

            {accounts.length === 0 ? (
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 text-sm text-zinc-400">
                No connected accounts yet.{' '}
                <Link href="/accounts" className="text-white underline">
                  Connect an account
                </Link>{' '}
                first.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {accounts.map((acc) => {
                  const selected = selectedIds.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggleAccount(acc.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-white text-zinc-950 border-white'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <span className="uppercase opacity-70">{acc.platform}</span>
                      <span>{acc.account_handle ? `@${acc.account_handle}` : acc.account_name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Optional YouTube Title */}
          {hasYouTube && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                YouTube Title (Optional)
              </label>
              <input
                type="text"
                value={youtubeTitle}
                onChange={(e) => setYoutubeTitle(e.target.value)}
                placeholder="Title for YouTube / Shorts"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600"
              />
            </div>
          )}

          {/* Caption */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Caption
              </label>
              <span className={`text-xs ${xOverLimit ? 'text-amber-400 font-medium' : 'text-zinc-500'}`}>
                {content.length} chars {hasX && '(X limit: 280)'}
              </span>
            </div>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post caption..."
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600 resize-y"
            />
          </div>

          {/* Media Upload */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Media (Image or Video, max 45 MB)
            </label>

            {mediaUrl ? (
              <div className="relative inline-flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-zinc-900/60">
                <span className="text-xs text-zinc-300 uppercase font-medium">{mediaType}</span>
                <span className="text-xs text-zinc-400 max-w-xs truncate">{mediaUrl}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaUrl(null);
                    setMediaType('text');
                  }}
                  className="p-1 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 p-6 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/60 cursor-pointer transition-colors text-sm text-zinc-400">
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading to storage...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Click to upload image or video</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Schedule Toggle & Submit */}
          <div className="pt-2 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setScheduleMode(!scheduleMode)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  scheduleMode
                    ? 'bg-zinc-800 border-zinc-600 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>{scheduleMode ? 'Scheduling' : 'Schedule for later'}</span>
              </button>

              {scheduleMode && (
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{scheduleMode ? 'Schedule Post' : 'Post Now'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
