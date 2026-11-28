'use client';

import { useEffect, useState } from 'react';
import { AppNav } from '@/components/AppNav';
import { Check } from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    limit: '2 connected accounts',
    features: ['Instagram, YouTube, X & Facebook', 'Immediate & scheduled posting', 'Per-account status tracking'],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$15/mo',
    limit: '10 connected accounts',
    features: ['Everything in Free', 'Up to 10 channels across any platform', 'Priority queue processing'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$39/mo',
    limit: '30 connected accounts',
    features: ['Everything in Starter', 'Up to 30 channels for agencies', 'Priority support'],
  },
];

export default function BillingPage() {
  const [currentTier, setCurrentTier] = useState<string>('free');

  useEffect(() => {
    fetch('/api/social/accounts')
      .then((r) => r.json())
      .then((data) => {
        if (data.profile?.plan_tier) setCurrentTier(data.profile.plan_tier);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNav />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight mb-1">Plans & Billing</h1>
        <p className="text-sm text-zinc-400 mb-8">
          Simple pricing based on total connected social accounts.
        </p>

        <div className="grid sm:grid-cols-3 gap-4">
          {PLANS.map((plan) => {
            const isCurrent = currentTier === plan.id;
            return (
              <div
                key={plan.id}
                className={`p-6 rounded-xl border flex flex-col justify-between ${
                  isCurrent
                    ? 'border-white bg-zinc-900/80'
                    : 'border-zinc-800 bg-zinc-900/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-semibold text-lg">{plan.name}</h2>
                    {isCurrent && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-zinc-950 font-medium">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold mb-1">{plan.price}</p>
                  <p className="text-xs text-zinc-400 mb-5">{plan.limit}</p>

                  <ul className="space-y-2 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  disabled={isCurrent}
                  className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                    isCurrent
                      ? 'bg-zinc-800 text-zinc-400 cursor-default'
                      : 'bg-white text-zinc-950 hover:bg-zinc-200'
                  }`}
                >
                  {isCurrent ? 'Active Plan' : `Upgrade to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
