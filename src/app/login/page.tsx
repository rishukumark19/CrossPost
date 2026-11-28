'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Layers, Loader2, Check } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({
          type: 'info',
          text: 'Check your email for a confirmation link to finish signing up.',
        });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        router.push('/compose');
        router.refresh();
      }
    }

    setLoading(false);
  }

  async function handleGoogleAuth() {
    setLoading(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setMessage({ type: 'error', text: error.message });
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 grid lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 border-r border-zinc-900 bg-zinc-950">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <Layers className="w-6 h-6 text-white" />
          <span>CrossPost</span>
        </Link>

        <div className="max-w-md">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Publish everywhere in seconds.
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-8">
            Connect multiple YouTube, Instagram, X, and Facebook accounts under one dashboard. No
            API keys, no bloated workflows.
          </p>
          <ul className="space-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Start free with 2 connected accounts</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Schedule or post immediately across all channels</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Per-account delivery status tracking</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-zinc-500">© {new Date().getFullYear()} CrossPost</p>
      </div>

      {/* Right Auth Card */}
      <div className="flex flex-col items-center justify-center px-4 py-12">
        <Link href="/" className="lg:hidden flex items-center gap-2 font-semibold text-lg mb-8">
          <Layers className="w-6 h-6 text-white" />
          <span>CrossPost</span>
        </Link>

        <div className="w-full max-w-sm border border-zinc-800 bg-zinc-900/50 rounded-2xl p-6 sm:p-8">
          <h1 className="text-xl font-semibold mb-1">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-zinc-400 mb-6">
            {isSignUp
              ? 'Start with 2 free connected social accounts.'
              : 'Sign in to manage your connected channels.'}
          </p>

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-sm font-medium transition-colors flex items-center justify-center gap-2 mb-4 disabled:opacity-50"
          >
            Continue with Google
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-zinc-900 px-2 text-zinc-500">or</span>
            </div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600"
              />
            </div>

            {message && (
              <p
                className={`text-xs p-3 rounded-xl border ${
                  message.type === 'error'
                    ? 'bg-red-950/50 border-red-900 text-red-300'
                    : 'bg-emerald-950/50 border-emerald-900 text-emerald-300'
                }`}
              >
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSignUp ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="text-xs text-zinc-400 text-center mt-6">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setMessage(null);
              }}
              className="text-white hover:underline font-medium"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
