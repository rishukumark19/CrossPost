import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';

const FEATURES = [
  {
    title: 'Connect any platform',
    body: 'Link multiple Instagram profiles, YouTube channels, X accounts, and Facebook Pages under one login — no API keys.',
  },
  {
    title: 'Write once, publish everywhere',
    body: 'Pick your channels, compose once, and CrossPost handles the rest across every selected platform.',
  },
  {
    title: 'Schedule with confidence',
    body: 'Queue posts in advance. Live character counters, timezone-aware scheduling, and 45 MB media uploads.',
  },
  {
    title: 'Real delivery status',
    body: 'See exactly which channel succeeded or failed on every single post, with error messages per account.',
  },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    sub: 'No credit card required',
    limit: '2 connected accounts',
    features: ['4 platforms supported', 'Post now or schedule', 'Per-account status'],
    cta: 'Get started free',
    highlight: false,
  },
  {
    name: 'Starter',
    price: '$15',
    sub: 'per month',
    limit: '10 connected accounts',
    features: ['Everything in Free', 'Mix platforms freely', '45 MB media uploads'],
    cta: 'Start Starter',
    highlight: true,
  },
  {
    name: 'Pro',
    price: '$39',
    sub: 'per month',
    limit: '30 connected accounts',
    features: ['Everything in Starter', 'Agency & multi-brand use', 'Priority support'],
    cta: 'Start Pro',
    highlight: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col">
      {/* Nav */}
      <header className="border-b border-white/[0.06] sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <span className="text-sm font-semibold tracking-tight">CrossPost</span>
          <nav className="hidden sm:flex items-center gap-7 text-[13px] text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] text-zinc-400 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link
              href="/login"
              className="text-[13px] font-medium px-3.5 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 transition-colors"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-24 pb-20 px-5 text-center max-w-3xl mx-auto">
          <p className="text-[13px] text-zinc-500 mb-6 tracking-wide uppercase">
            Instagram · YouTube · X · Facebook
          </p>
          <h1 className="text-[42px] sm:text-[58px] font-bold leading-[1.08] tracking-tight mb-6 text-white">
            One place for all<br className="hidden sm:block" /> your social channels.
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg max-w-xl mx-auto leading-relaxed mb-9">
            CrossPost lets you connect multiple accounts per platform and publish to all of them from a single composer. No agency software. No API keys.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-100 transition-colors"
          >
            Start free — 2 accounts included <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Divider */}
        <div className="border-t border-white/[0.05]" />

        {/* Features */}
        <section id="features" className="py-20 px-5">
          <div className="max-w-5xl mx-auto">
            <p className="text-[13px] text-zinc-500 uppercase tracking-wide mb-10">How it works</p>
            <div className="grid sm:grid-cols-2 gap-px border border-white/[0.06] rounded-2xl overflow-hidden bg-white/[0.04]">
              {FEATURES.map((f) => (
                <div key={f.title} className="bg-[#0a0a0a] p-7">
                  <h3 className="text-sm font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-white/[0.05]" />

        {/* Pricing */}
        <section id="pricing" className="py-20 px-5">
          <div className="max-w-4xl mx-auto">
            <p className="text-[13px] text-zinc-500 uppercase tracking-wide mb-3">Pricing</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-12">
              Simple. No surprises.
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-2xl border p-6 flex flex-col ${
                    plan.highlight
                      ? 'border-white bg-white/[0.06]'
                      : 'border-white/[0.08] bg-white/[0.02]'
                  }`}
                >
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-zinc-300">{plan.name}</span>
                      {plan.highlight && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-white text-zinc-950 font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1 mb-0.5">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-xs text-zinc-500">{plan.sub}</span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">{plan.limit}</p>
                  </div>

                  <ul className="space-y-2.5 mb-7 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[13px] text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/login"
                    className={`text-center py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      plan.highlight
                        ? 'bg-white text-zinc-950 hover:bg-zinc-100'
                        : 'bg-white/[0.07] text-zinc-100 hover:bg-white/[0.12] border border-white/[0.1]'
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

      {/* Footer */}
      <footer className="border-t border-white/[0.05] py-8 px-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} CrossPost</span>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-300 transition-colors">Terms</Link>
            <Link href="/login" className="hover:text-zinc-300 transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
