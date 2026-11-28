'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const NAV = [
  { href: '/compose', label: 'Compose' },
  { href: '/posts', label: 'Posts' },
  { href: '/accounts', label: 'Accounts' },
  { href: '/billing', label: 'Billing' },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <header className="border-b border-white/[0.06] bg-[#0a0a0a]/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-5 h-13 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link href="/compose" className="text-sm font-semibold tracking-tight text-white shrink-0">
            CrossPost
          </Link>
          <nav className="flex items-center gap-0.5">
            {NAV.map(({ href, label }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-3 py-1.5 rounded-lg text-[13px] transition-colors ${
                    active
                      ? 'text-white bg-white/[0.08]'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
        <button
          onClick={signOut}
          className="text-[13px] text-zinc-500 hover:text-zinc-200 transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
