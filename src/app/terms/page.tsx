import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <header className="border-b border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight text-white">CrossPost</Link>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-5 py-14">
        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Terms of Service</h1>
        <p className="text-xs text-zinc-600 mb-10">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <div className="prose prose-sm prose-invert max-w-none space-y-7 text-zinc-400 leading-relaxed [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-zinc-200 [&_h2]:mb-2 [&_h2]:mt-7">
          <p>By using CrossPost ("Service") you agree to these Terms. If you do not agree, do not use the Service.</p>

          <h2>Use of the service</h2>
          <p>CrossPost provides tools to connect and publish to social media accounts. You are responsible for ensuring your use of the Service complies with the terms of service of each social media platform you connect (Instagram, YouTube, X/Twitter, Facebook). CrossPost is not affiliated with these platforms.</p>

          <h2>Account responsibility</h2>
          <p>You are responsible for maintaining the security of your account credentials. You must not share your account with others or use CrossPost to publish content on behalf of third parties without their explicit permission.</p>

          <h2>Prohibited use</h2>
          <p>You may not use CrossPost to publish spam, illegal content, hate speech, or content that violates the terms of any connected social media platform. We reserve the right to terminate accounts in violation of these terms without notice.</p>

          <h2>Subscription and billing</h2>
          <p>Paid plans are billed monthly via Razorpay. Subscriptions renew automatically until cancelled. Refunds are issued at our discretion. Free-tier downgrades take effect at the end of the billing period. Contact <a href="mailto:support@qdrop.live" className="text-zinc-200 underline underline-offset-2">support@qdrop.live</a> for billing issues.</p>

          <h2>Service availability</h2>
          <p>We aim for high availability but do not guarantee uninterrupted service. We are not liable for missed scheduled posts or publishing failures caused by third-party platform API outages or rate limits.</p>

          <h2>Intellectual property</h2>
          <p>Content you create and publish via CrossPost remains yours. CrossPost does not claim ownership of your content.</p>

          <h2>Limitation of liability</h2>
          <p>To the maximum extent permitted by law, CrossPost is not liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>

          <h2>Changes to these terms</h2>
          <p>We may update these Terms from time to time. Continued use of the Service after changes constitutes acceptance of the updated Terms.</p>

          <h2>Contact</h2>
          <p>Questions? Email us at <a href="mailto:support@qdrop.live" className="text-zinc-200 underline underline-offset-2">support@qdrop.live</a>.</p>
        </div>
      </main>
      <footer className="border-t border-white/[0.05] py-6 px-5">
        <div className="max-w-5xl mx-auto flex gap-5 text-xs text-zinc-600">
          <Link href="/" className="hover:text-zinc-400 transition-colors">Home</Link>
          <Link href="/privacy" className="hover:text-zinc-400 transition-colors">Privacy</Link>
        </div>
      </footer>
    </div>
  );
}
