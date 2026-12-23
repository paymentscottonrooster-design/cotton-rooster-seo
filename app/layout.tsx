import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { SITE_URL } from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

const rawIosAppId = (process.env.NEXT_PUBLIC_IOS_APP_ID || '').trim();
const iosAppId = /^\d+$/.test(rawIosAppId) ? rawIosAppId : '6836520338';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'Cotton Rooster',
  title: {
    default: 'Cotton Rooster — Short-Track Race Schedules, Class Rules & Motorsports Classifieds',
    template: '%s | Cotton Rooster'
  },
  description:
    'Discover short-track race schedules, division rulebooks, racer videos, and motorsports classifieds across North America on Cotton Rooster.',
  openGraph: {
    type: 'website',
    siteName: 'Cotton Rooster',
    url: SITE_URL,
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'Cotton Rooster'
      }
    ]
  },
  twitter: {
    card: 'summary',
    images: ['/logo.png']
  },
  other: {
    'apple-itunes-app': `app-id=${iosAppId}`
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Cotton Rooster',
        url: `${SITE_URL}/`
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Cotton Rooster',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/logo.png`,
          width: 512,
          height: 512
        }
      }
    ]
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <header className="nav">
          <div className="nav-inner">
            <Link
              href="/"
              className="brand"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}
            >
              <img
                src="/logo.png"
                alt=""
                width={28}
                height={28}
                style={{ borderRadius: 7, display: 'block' }}
              />
              <span>
                Cotton <span>Rooster</span>
              </span>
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
