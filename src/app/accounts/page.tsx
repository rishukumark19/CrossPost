'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { Plus, Trash2, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

type Platform = 'instagram' | 'youtube' | 'x' | 'facebook';

interface SocialAccount {
  id: string;
  platform: Platform;
  provider_account_id: string;
  account_name: string;
  account_handle: string | null;
  avatar_url: string | null;
  is_active: boolean;
}

interface Profile {
  plan_tier: 'free' | 'starter' | 'pro';
  max_accounts: number;
}

const PLATFORMS: { id: Platform; label: string; badge: string }[] = [
  { id: 'instagram', label: 'Instagram', badge: 'IG' },
  { id: 'youtube', label: 'YouTube', badge: 'YT' },
  { id: 'x', label: 'X (Twitter)', badge: 'X' },
  { id: 'facebook', label: 'Facebook Page', badge: 'FB' },
];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [profile, setProfile] = useState<Profile>({ plan_tier: 'free', max_accounts: 2 });
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<Platform | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function loadAccounts() {
    setLoading(true);
    try {
      const res = await fetch('/api/social/accounts');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load accounts');
      setAccounts(data.accounts || []);
      if (data.profile) setProfile(data.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected');
    const errParam = params.get('error');
    if (connected) setSuccess(`Connected ${connected} account successfully.`);
    if (errParam) setError(errParam);
    loadAccounts();
  }, []);

  async function handleConnect(platform: Platform) {
    setConnecting(platform);
    setError(null);
    try {
      const res = await fetch(`/api/social/connect?platform=${platform}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to start connection');
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      setConnecting(null);
    }
  }

  async function handleDisconnect(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/social/accounts/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to disconnect');
      }
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect');
    }
  }

  const atLimit = accounts.length >= profile.max_accounts;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNav />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Connected Accounts</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Connect multiple Instagram, YouTube, X, and Facebook accounts under one dashboard.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300">
              {accounts.length} / {profile.max_accounts} accounts ({profile.plan_tier})
            </span>
            {atLimit && (
              <Link
                href="/billing"
                className="text-xs px-3 py-1.5 rounded-full bg-white text-zinc-950 font-medium hover:bg-zinc-200 transition-colors"
              >
                Upgrade
              </Link>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-lg border border-red-900 bg-red-950/40 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3.5 rounded-lg border border-emerald-900 bg-emerald-950/40 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Connect Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => handleConnect(p.id)}
              disabled={connecting !== null || atLimit}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:border-zinc-700 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {connecting === p.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 text-zinc-400" />
              )}
              <span>Connect {p.label}</span>
            </button>
          ))}
        </div>

        {/* Connected Accounts List */}
        <div className="border border-zinc-800 rounded-xl bg-zinc-900/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800 text-xs font-medium text-zinc-400 uppercase tracking-wider">
            Active Channels
          </div>

          {loading ? (
            <div className="p-8 flex items-center justify-center text-zinc-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Loading accounts...
            </div>
          ) : accounts.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-sm">
              No social accounts connected yet. Click one of the buttons above to link your first channel.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-800/80">
              {accounts.map((acc) => (
                <li key={acc.id} className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {acc.avatar_url ? (
                      <img
                        src={acc.avatar_url}
                        alt={acc.account_name}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-700"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-300 uppercase">
                        {acc.platform.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-zinc-100 truncate">
                          {acc.account_name}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 uppercase">
                          {acc.platform}
                        </span>
                      </div>
                      {acc.account_handle && (
                        <p className="text-xs text-zinc-500 truncate">@{acc.account_handle}</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDisconnect(acc.id)}
                    className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800/70 transition-colors"
                    title="Disconnect account"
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
