import Link from 'next/link';
import { Layers, ArrowRight, Check, Sparkles, Zap, Shield, CalendarClock } from 'lucide-react';

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'For creators testing multi-channel publishing.',
    accounts: '2 connected accounts',
    features: [
      'Instagram, YouTube, X & Facebook',
      'Immediate & scheduled posting',
      'Per-account delivery status',
      'Zero API keys required',
    ],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Starter',
    price: '$15',
    period: '/month',
    desc: 'For growing creators & solo brands.',
    accounts: '10 connected accounts',
    features: [
      'Everything in Free',
      'Up to 10 channels across any platform',
      '45 MB image & video uploads',
      'Priority queue processing',
    ],
    cta: 'Get Starter',
    popular: true,
  },
  {
    name: 'Pro',
    price: '$39',
    period: '/month',
    desc: 'For agencies & multi-brand teams.',
    accounts: '30 connected accounts',
    features: [
      'Everything in Starter',
      'Up to 30 channels across any platform',
      'Multi-brand channel management',
      'Priority support',
    ],
    cta: 'Get Pro',
    popular: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-white selection:text-zinc-950">
      {/* Navbar */}
      <header className="border-b border-zinc-900/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-base tracking-tight">
            <Layers className="w-5 h-5 text-white" />
            <span>CrossPost</span>
          </Link>

          <nav className="hidden sm:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-zinc-400 hover:text-white transition-colors px-2 py-1"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-20 pb-24 px-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-800/30 via-zinc-950 to-zinc-950 pointer-events-none" />

          <div className="relative max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/60 text-xs text-zinc-300 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Instagram • YouTube • X • Facebook Pages</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] mb-6 bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
              All your social channels.
              <br />
              One clean command center.
            </h1>

            <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mb-9 leading-relaxed">
              Connect multiple YouTube channels, Instagram profiles, X accounts, and Facebook Pages
              under one login. Write once, schedule everywhere, and track every post—with zero API
              keys to manage.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-colors"
              >
                <span>Start Free (2 Accounts)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#pricing"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-200 font-medium text-sm hover:bg-zinc-900 transition-colors"
              >
                See Pricing
              </a>
            </div>
          </div>

          {/* Sleek Dashboard Preview Mockup */}
          <div className="relative max-w-4xl mx-auto mt-16 rounded-2xl border border-zinc-800/90 bg-zinc-900/40 p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              </div>
              <span className="text-xs text-zinc-500 font-mono">qdrop.live/compose</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-900 text-emerald-300">
                4 channels connected
              </span>
            </div>
            <div className="grid sm:grid-cols-4 gap-2.5 mb-4">
              {['IG • @studio.daily', 'YT • Tech Clips', 'X • @founder_hq', 'FB • Brand Page'].map(
                (ch) => (
                  <div
                    key={ch}
                    className="px-3 py-2 rounded-lg bg-white text-zinc-950 text-xs font-medium flex items-center justify-between"
                  >
                    <span className="truncate">{ch}</span>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  </div>
                )
              )}
            </div>
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800/80 text-sm text-zinc-300">
              Launching our new product update today! Schedule once, publish to every channel in
              seconds.
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 px-4 border-t border-zinc-900">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                Built for speed, not bloat
              </h2>
              <p className="text-sm text-zinc-400">
                Everything you need to run multiple social channels without enterprise clutter.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              <div className="p-6 rounded-xl border border-zinc-800/80 bg-zinc-900/30">
                <Zap className="w-5 h-5 text-white mb-4" />
                <h3 className="font-semibold mb-2">1-Click OAuth Linking</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Connect multiple accounts per platform—even 5 YouTube channels or 4 Instagram
                  pages—under one login.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-zinc-800/80 bg-zinc-900/30">
                <CalendarClock className="w-5 h-5 text-white mb-4" />
                <h3 className="font-semibold mb-2">Write Once, Schedule Anywhere</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Live character counters per platform, 45 MB media uploads, and instant or
                  scheduled publishing.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-zinc-800/80 bg-zinc-900/30">
                <Shield className="w-5 h-5 text-white mb-4" />
                <h3 className="font-semibold mb-2">Per-Account Status Tracking</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  See exactly which channel succeeded or failed on every post, with automatic media
                  cleanup.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-20 px-4 border-t border-zinc-900">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                Simple, transparent pricing
              </h2>
              <p className="text-sm text-zinc-400">
                Start free with 2 connected accounts. Upgrade only when you add more channels.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`p-6 rounded-2xl border flex flex-col justify-between ${
                    plan.popular
                      ? 'border-white bg-zinc-900/80 shadow-xl'
                      : 'border-zinc-800 bg-zinc-900/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{plan.name}</h3>
                      {plan.popular && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white text-zinc-950 font-medium">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-xs text-zinc-400">{plan.period}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-5">{plan.desc}</p>

                    <div className="text-xs font-medium text-zinc-200 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 mb-5 inline-block">
                      {plan.accounts}
                    </div>

                    <ul className="space-y-2.5 mb-8">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-zinc-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="/login"
                    className={`w-full py-2.5 rounded-xl text-sm font-medium text-center transition-colors ${
                      plan.popular
                        ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                        : 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-900 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-zinc-400" />
            <span>CrossPost — Multi-Account Social Command Center</span>
          </div>
          <span>© {new Date().getFullYear()} CrossPost. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
