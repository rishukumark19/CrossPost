'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const supabase = createClient();

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) setMsg({ type: 'error', text: error.message });
      else setMsg({ type: 'info', text: 'Check your email to confirm your account.' });
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg({ type: 'error', text: error.message });
      else { router.push('/compose'); router.refresh(); }
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex">
      {/* Left panel — desktop only */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 border-r border-white/[0.06] p-12">
        <Link href="/" className="text-sm font-semibold tracking-tight text-white">CrossPost</Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-4 text-white">
            All your channels.<br />One composer.
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
            Connect multiple Instagram, YouTube, X, and Facebook accounts — no API keys, no bloated dashboards.
          </p>
        </div>
        <p className="text-xs text-zinc-600">© {new Date().getFullYear()} CrossPost</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-14">
        <Link href="/" className="lg:hidden text-sm font-semibold tracking-tight text-white mb-10">
          CrossPost
        </Link>

        <div className="w-full max-w-[360px]">
          <h1 className="text-xl font-semibold text-white mb-1">
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </h1>
          <p className="text-sm text-zinc-500 mb-7">
            {mode === 'signin'
              ? 'Welcome back.'
              : 'Free plan included — 2 accounts, no card required.'}
          </p>

          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-sm text-zinc-200 font-medium transition-colors mb-5 disabled:opacity-50"
          >
            Continue with Google
          </button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.07]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#0a0a0a] px-3 text-xs text-zinc-600">or</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
            />

            {msg && (
              <div className={`text-xs px-3.5 py-3 rounded-xl border ${
                msg.type === 'error'
                  ? 'border-red-900/60 bg-red-950/30 text-red-400'
                  : 'border-emerald-900/60 bg-emerald-950/30 text-emerald-400'
              }`}>
                {msg.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="text-xs text-zinc-500 text-center mt-6">
            {mode === 'signin' ? 'No account?' : 'Already have one?'}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMsg(null); }}
              className="text-zinc-200 hover:text-white underline underline-offset-2"
            >
              {mode === 'signin' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          <p className="text-[11px] text-zinc-600 text-center mt-4">
            By continuing you agree to our{' '}
            <Link href="/terms" className="underline underline-offset-2 hover:text-zinc-400">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-zinc-400">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
