import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { SITE_URL } from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

const iosAppId = process.env.NEXT_PUBLIC_IOS_APP_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Cotton Rooster — Short-Track Race Schedules, Class Rules & Motorsports Classifieds',
    template: '%s | Cotton Rooster'
  },
  description:
    'Discover short-track race schedules, division rulebooks, racer videos, and motorsports classifieds across North America on Cotton Rooster.',
  openGraph: {
    type: 'website',
    siteName: 'Cotton Rooster',
    url: SITE_URL
  },
  ...(iosAppId ? { appleWebApp: { capable: true }, other: { 'apple-itunes-app': `app-id=${iosAppId}` } } : {})
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="nav">
          <div className="nav-inner">
            <Link href="/" className="brand">
              Cotton <span>Rooster</span>
            </Link>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Link href="/" style={{ fontSize: 14, color: '#cbd5e1' }}>
                Tracks &amp; Schedules
              </Link>
              <AppGateCta compact label="Get the App" />
            </div>
          </div>
        </header>
        <main className="container">{children}</main>
        <AppGateCta />
      </body>
    </html>
  );
}
