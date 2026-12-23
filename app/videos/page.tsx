import type { Metadata } from 'next';
import Link from 'next/link';
import {
  SITE_URL,
  buildPostSeoCopy,
  fetchPublicVideoPosts,
  resolvePostThumbnailUrl
} from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Short-Track Racer Videos & Trackside Highlights',
  description:
    'Watch dirt and paved oval short-track racing videos, onboard laps, heat race highlights, and pit clips from drivers and tracks across North America on Cotton Rooster.',
  alternates: { canonical: `${SITE_URL}/videos` },
  openGraph: {
    title: 'Short-Track Racer Videos & Trackside Highlights | Cotton Rooster',
    description:
      'Watch short-track racing videos, onboard laps, and trackside highlights on Cotton Rooster.',
    url: `${SITE_URL}/videos`
  }
};

export default async function VideosIndexPage() {
  const videos = await fetchPublicVideoPosts(200);

  return (
    <div>
      <section style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, color: '#fff', margin: '0 0 8px' }}>
          Short-Track Racer Videos &amp; Trackside Highlights
        </h1>
        <p style={{ color: '#94a3b8', maxWidth: 740, lineHeight: 1.5, margin: 0 }}>
          Watch recent short-track racing clips, heat race battles, onboard footage, and pit updates shared by drivers and tracks on Cotton Rooster.
        </p>
      </section>

      {videos.length === 0 ? (
        <div className="card" style={{ color: '#94a3b8' }}>
          No public racer videos found right now. Check back soon for fresh trackside highlights!
        </div>
      ) : (
        <div className="grid">
          {videos.map((post) => {
            const seo = buildPostSeoCopy(post);
            const thumb = resolvePostThumbnailUrl(post);
            return (
              <Link key={post.id} href={`/post/${post.id}`} className="card">
                {thumb ? (
                  <div style={{ position: 'relative', marginBottom: 10 }}>
                    <img
                      src={thumb}
                      alt={seo.heading.slice(0, 80)}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: 175,
                        objectFit: 'cover',
                        borderRadius: 10,
                        display: 'block',
                        background: '#0f172a'
                      }}
                    />
                    <span
                      className="pill"
                      style={{
                        position: 'absolute',
                        bottom: 8,
                        left: 8,
                        background: 'rgba(15, 23, 42, 0.88)'
                      }}
                    >
                      ▶ Watch Video
                    </span>
                  </div>
                ) : null}
                <h2 style={{ margin: '0 0 6px', color: '#fff', fontSize: 15, lineHeight: 1.4 }}>
                  {seo.heading.length > 95 ? `${seo.heading.slice(0, 92)}...` : seo.heading}
                </h2>
                <div style={{ color: '#94a3b8', fontSize: 12 }}>
                  {seo.authorName}
                  {seo.trackOrLocation ? ` • ${seo.trackOrLocation}` : ''} • {seo.dateLabel}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
