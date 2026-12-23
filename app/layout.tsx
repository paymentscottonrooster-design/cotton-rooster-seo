import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { SITE_URL } from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

const rawIosAppId = (process.env.NEXT_PUBLIC_IOS_APP_ID || '').trim();
const iosAppId = /^\d+$/.test(rawIosAppId) ? rawIosAppId : '6836520338';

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
  other: {
    'apple-itunes-app': `app-id=${iosAppId}`
  }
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
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
              <Link href="/" style={{ fontSize: 14, color: '#cbd5e1' }}>
                Tracks &amp; Schedules
              </Link>
              <Link href="/videos" style={{ fontSize: 14, color: '#cbd5e1' }}>
                Racer Videos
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
