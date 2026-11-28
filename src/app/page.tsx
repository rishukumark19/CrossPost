import Link from 'next/link';
import { Layers, ArrowRight, Check } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-900">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <Layers className="w-5 h-5 text-white" />
            <span>CrossPost</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-zinc-400 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-20 w-full">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
            All your social channels. One clean dashboard.
          </h1>
          <p className="text-zinc-400 text-lg mb-8">
            Connect multiple YouTube, Instagram, X, and Facebook accounts under one login. Write once, schedule everywhere, and track every post—with zero API keys to manage.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-colors"
            >
              <span>Start Free (2 Accounts)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="mt-24 grid sm:grid-cols-3 gap-4">
          {[
            { name: 'Free', price: '$0', desc: 'Up to 2 connected accounts' },
            { name: 'Starter', price: '$15/mo', desc: 'Up to 10 connected accounts' },
            { name: 'Pro', price: '$39/mo', desc: 'Up to 30 connected accounts' },
          ].map((tier) => (
            <div key={tier.name} className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/30">
              <h3 className="font-semibold mb-1">{tier.name}</h3>
              <p className="text-2xl font-bold mb-1">{tier.price}</p>
              <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                {tier.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
