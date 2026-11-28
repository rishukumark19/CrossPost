'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      setMsg({ type: 'error', text: error.message });
    } else {
      setStep('otp');
      setMsg({ type: 'info', text: `We sent a 6-digit code to ${email}.` });
    }
    setLoading(false);
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const supabase = createClient();

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otp.trim(),
      type: 'email',
    });

    if (error) {
      setMsg({ type: 'error', text: error.message });
      setLoading(false);
    } else {
      router.push('/compose');
      router.refresh();
    }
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
            {step === 'email' ? 'Sign in' : 'Enter verification code'}
          </h1>
          <p className="text-sm text-zinc-500 mb-7">
            {step === 'email'
              ? 'No password needed — we’ll email you a 6-digit code.'
              : `Check ${email} for your 6-digit login code.`}
          </p>

          {step === 'email' && (
            <>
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
            </>
          )}

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                Send 6-digit code
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm tracking-widest text-center font-mono placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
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
                disabled={loading || otp.length < 6}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verify &amp; sign in
              </button>

              <button
                type="button"
                onClick={() => { setStep('email'); setOtp(''); setMsg(null); }}
                className="w-full text-xs text-zinc-500 hover:text-zinc-300 py-1 transition-colors"
              >
                Use a different email
              </button>
            </form>
          )}

          <p className="text-[11px] text-zinc-600 text-center mt-6">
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
