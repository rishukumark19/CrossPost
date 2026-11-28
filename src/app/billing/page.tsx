'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppNav } from '@/components/AppNav';
import { Check } from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    sub: 'No card required',
    limit: '2 accounts',
    features: ['4 platforms supported', 'Post now or schedule', 'Per-account status'],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$15',
    sub: '/month',
    limit: '10 accounts',
    features: ['Everything in Free', 'Mix platforms freely', '45 MB media uploads'],
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$39',
    sub: '/month',
    limit: '30 accounts',
    features: ['Everything in Starter', 'Agency & multi-brand', 'Priority support'],
  },
];

export default function BillingPage() {
  const [current, setCurrent] = useState('free');

  useEffect(() => {
    fetch('/api/social/accounts').then(r => r.json()).then(d => {
      if (d.profile?.plan_tier) setCurrent(d.profile.plan_tier);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <AppNav />
      <main className="max-w-3xl mx-auto px-5 py-10">
        <h1 className="text-lg font-semibold text-white mb-1">Billing</h1>
        <p className="text-sm text-zinc-500 mb-9">
          Upgrade to connect more channels across your platforms.
        </p>

        <div className="grid sm:grid-cols-3 gap-4">
          {PLANS.map(plan => {
            const isCurrent = current === plan.id;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 flex flex-col ${
                  isCurrent
                    ? 'border-white/20 bg-white/[0.05]'
                    : 'border-white/[0.07] bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-zinc-300">{plan.name}</span>
                  {isCurrent && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-white/[0.1] text-zinc-300 font-medium">
                      Current
                    </span>
                  )}
                  {'popular' in plan && plan.popular && !isCurrent && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-white text-zinc-950 font-semibold">
                      Popular
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mb-0.5">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-xs text-zinc-500">{plan.sub}</span>
                </div>
                <p className="text-xs text-zinc-600 mb-5">{plan.limit}</p>

                <ul className="space-y-2 mb-7 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-xs text-zinc-400">
                      <Check className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  disabled={isCurrent}
                  className={`w-full py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                    isCurrent
                      ? 'bg-white/[0.05] text-zinc-600 cursor-default'
                      : 'bg-white text-zinc-950 hover:bg-zinc-100'
                  }`}
                >
                  {isCurrent ? 'Current plan' : `Switch to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-zinc-600 mt-8 text-center">
          Billing is managed via Razorpay. Contact{' '}
          <a href="mailto:support@qdrop.live" className="underline underline-offset-2 hover:text-zinc-400">
            support@qdrop.live
          </a>{' '}
          for plan changes.
        </p>
      </main>
    </div>
  );
}
