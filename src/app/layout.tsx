import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CrossPost — Multi-Channel Social Publishing',
  description:
    'Connect multiple Instagram, YouTube, X, and Facebook accounts. Write once, publish everywhere.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://qdrop.live'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0a0a0a] text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
