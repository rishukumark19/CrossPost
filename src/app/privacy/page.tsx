import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <header className="border-b border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight text-white">CrossPost</Link>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-5 py-14">
        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Privacy Policy</h1>
        <p className="text-xs text-zinc-600 mb-10">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <div className="prose prose-sm prose-invert max-w-none space-y-7 text-zinc-400 leading-relaxed [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-zinc-200 [&_h2]:mb-2 [&_h2]:mt-7">
          <p>CrossPost ("we", "us", or "our") is committed to protecting your privacy. This policy explains what information we collect, how we use it, and your rights.</p>

          <h2>Information we collect</h2>
          <p>We collect information you provide when creating an account (email address and password), information from OAuth providers if you sign in with Google, and social media account metadata (account names, handles, avatar URLs) returned by the Zernio API when you connect a social channel. We do not store social media passwords or tokens on our servers beyond what is managed by our third-party OAuth provider.</p>

          <h2>How we use your information</h2>
          <p>We use your information to provide and improve CrossPost, to authenticate your sessions, to publish and schedule posts on your behalf to connected social accounts, and to process subscription billing via Razorpay. We do not sell your data to third parties.</p>

          <h2>Data storage</h2>
          <p>Your data is stored in Supabase (PostgreSQL) hosted in a secure cloud environment. Media files you upload are stored temporarily in Supabase Storage and automatically deleted once all target accounts successfully publish the associated post.</p>

          <h2>Third-party services</h2>
          <p>CrossPost uses Supabase (database and authentication), Zernio (social media publishing API), and Razorpay (payment processing). Each service has its own privacy policy. We encourage you to review them.</p>

          <h2>Cookies and sessions</h2>
          <p>We use secure, HTTP-only cookies solely for maintaining your authenticated session. We do not use tracking or advertising cookies.</p>

          <h2>Your rights</h2>
          <p>You may request deletion of your account and associated data at any time by emailing <a href="mailto:support@qdrop.live" className="text-zinc-200 underline underline-offset-2">support@qdrop.live</a>. We will process deletion requests within 30 days.</p>

          <h2>Contact</h2>
          <p>Questions about this policy? Email us at <a href="mailto:support@qdrop.live" className="text-zinc-200 underline underline-offset-2">support@qdrop.live</a>.</p>
        </div>
      </main>
      <footer className="border-t border-white/[0.05] py-6 px-5">
        <div className="max-w-5xl mx-auto flex gap-5 text-xs text-zinc-600">
          <Link href="/" className="hover:text-zinc-400 transition-colors">Home</Link>
          <Link href="/terms" className="hover:text-zinc-400 transition-colors">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
