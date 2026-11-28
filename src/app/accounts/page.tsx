'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { Plus, Trash2, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

type Platform = 'instagram' | 'youtube' | 'x' | 'facebook';

interface SocialAccount {
  id: string;
  platform: Platform;
  account_name: string;
  account_handle: string | null;
  avatar_url: string | null;
}

interface Profile {
  plan_tier: 'free' | 'starter' | 'pro';
  max_accounts: number;
}

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'x', label: 'X (Twitter)' },
  { id: 'facebook', label: 'Facebook' },
];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [profile, setProfile] = useState<Profile>({ plan_tier: 'free', max_accounts: 2 });
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<Platform | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/social/accounts');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load');
      setAccounts(data.accounts || []);
      if (data.profile) setProfile(data.profile);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('connected')) setSuccess(`Connected ${p.get('connected')} successfully.`);
    if (p.get('error')) setError(p.get('error'));
    load();
  }, []);

  async function handleConnect(platform: Platform) {
    setConnecting(platform);
    setError(null);
    try {
      const res = await fetch(`/api/social/connect?platform=${platform}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start OAuth');
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connection failed');
      setConnecting(null);
    }
  }

  async function handleDisconnect(id: string) {
    const res = await fetch(`/api/social/accounts/${id}`, { method: 'DELETE' });
    if (res.ok) setAccounts((prev) => prev.filter((a) => a.id !== id));
    else setError('Failed to disconnect account.');
  }

  const atLimit = accounts.length >= profile.max_accounts;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <AppNav />
      <main className="max-w-3xl mx-auto px-5 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-lg font-semibold text-white">Accounts</h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              {accounts.length} of {profile.max_accounts} channels connected
              {' · '}
              <span className="capitalize">{profile.plan_tier} plan</span>
            </p>
          </div>
          {atLimit && (
            <Link
              href="/billing"
              className="text-[13px] font-medium px-3.5 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 transition-colors"
            >
              Upgrade
            </Link>
          )}
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl border border-red-900/50 bg-red-950/20 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl border border-emerald-900/50 bg-emerald-950/20 text-emerald-400 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {success}
          </div>
        )}

        {/* Connect buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-8">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => handleConnect(p.id)}
              disabled={!!connecting || atLimit}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-[13px] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {connecting === p.id
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <Plus className="w-3.5 h-3.5 text-zinc-500" />
              }
              {p.label}
            </button>
          ))}
        </div>

        {/* Account list */}
        <div className="border border-white/[0.07] rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.06]">
            <span className="text-[11px] font-medium text-zinc-600 uppercase tracking-widest">
              Connected channels
            </span>
          </div>

          {loading ? (
            <div className="px-5 py-10 flex items-center justify-center gap-2 text-zinc-600 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading...
            </div>
          ) : accounts.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-zinc-600">
              No accounts connected yet. Click a platform above to get started.
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.05]">
              {accounts.map((acc) => (
                <li key={acc.id} className="flex items-center justify-between px-5 py-4 gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {acc.avatar_url ? (
                      <img src={acc.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover border border-white/10" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white/[0.07] flex items-center justify-center text-xs font-semibold text-zinc-400 uppercase">
                        {acc.platform.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 truncate">{acc.account_name}</p>
                      {acc.account_handle && (
                        <p className="text-xs text-zinc-500 truncate">@{acc.account_handle}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-white/[0.06] text-zinc-400 uppercase">
                      {acc.platform}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDisconnect(acc.id)}
                    className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-white/[0.05] transition-colors"
                    title="Disconnect"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
