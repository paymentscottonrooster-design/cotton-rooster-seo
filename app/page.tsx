import Link from 'next/link';
import {
  buildPostSeoCopy,
  fetchAllApprovedTracks,
  fetchPublicClassifieds,
  fetchPublicPosts,
  fetchPublicVideoPosts,
  pickArr,
  pickStr,
  resolvePostThumbnailUrl,
  resolvePostVideoUrl,
  slugifyTrack
} from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export default async function HomePage() {
  const [tracks, videoPosts, recentPosts, listings] = await Promise.all([
    fetchAllApprovedTracks(),
    fetchPublicVideoPosts(12),
    fetchPublicPosts(12),
    fetchPublicClassifieds(12)
  ]);

  const videoIds = new Set(videoPosts.map((v) => String(v.id)));
  const photoPosts = recentPosts
    .filter((p) => !videoIds.has(String(p.id)) && !resolvePostVideoUrl(p))
    .slice(0, 6);

  return (
    <div>
      <section style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 30, color: '#fff', marginBottom: 8 }}>
          Short-Track Schedules, Tech Rules, Racer Clips &amp; Classifieds
        </h1>
        <p style={{ color: '#94a3b8', maxWidth: 720, lineHeight: 1.5 }}>
          Browse live track schedules, division rulebooks, trackside highlights, and race cars or parts for sale—powered by the Cotton Rooster racing community.
        </p>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 21, color: '#fff', marginBottom: 14 }}>
          Tracks &amp; Upcoming Season Schedules ({tracks.length})
        </h2>
        <div className="grid">
          {tracks.map((t) => {
            const slug = slugifyTrack(t.name, t.id);
            const cover = pickStr(t, ['cover_url', 'image_url']);
            return (
              <Link key={t.id} href={`/tracks/${slug}`} className="card">
                {cover ? (
                  <img
                    src={cover}
                    alt={t.name}
                    style={{
                      width: '100%',
                      height: 150,
                      objectFit: 'cover',
                      borderRadius: 10,
                      marginBottom: 12
                    }}
                  />
                ) : null}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {t.surface ? <span className="pill">{t.surface}</span> : null}
                  {t.track_length ? <span className="pill">{t.track_length}</span> : null}
                </div>
                <h3 style={{ margin: '0 0 4px', color: '#fff', fontSize: 18 }}>{t.name}</h3>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>
                  {pickStr(t, ['city_region', 'location_name'], 'View Schedule & Class Rules')}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {videoPosts.length > 0 ? (
        <section style={{ marginBottom: 40 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 14
            }}
          >
            <h2 style={{ fontSize: 21, color: '#fff', margin: 0 }}>
              Latest Racer Videos
            </h2>
            <Link
              href="/videos"
              style={{ fontSize: 14, color: '#60a5fa', fontWeight: 600 }}
            >
              Watch All Racer Videos →
            </Link>
          </div>
          <div className="grid">
            {videoPosts.map((p) => {
              const seo = buildPostSeoCopy(p);
              const thumb = resolvePostThumbnailUrl(p);
              return (
                <Link key={p.id} href={`/post/${p.id}`} className="card">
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
                        ▶ Watch Clip
                      </span>
                    </div>
                  ) : null}
                  <h3 style={{ margin: '0 0 6px', color: '#fff', fontSize: 15, lineHeight: 1.4 }}>
                    {seo.heading.length > 90 ? `${seo.heading.slice(0, 87)}...` : seo.heading}
                  </h3>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>
                    {seo.authorName}
                    {seo.trackOrLocation ? ` • ${seo.trackOrLocation}` : ''} • {seo.dateLabel}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {photoPosts.length > 0 ? (
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 21, color: '#fff', marginBottom: 14 }}>
            Trackside Photos &amp; Pit Updates
          </h2>
          <div className="grid">
            {photoPosts.map((p) => {
              const seo = buildPostSeoCopy(p);
              const thumb = resolvePostThumbnailUrl(p);
              return (
                <Link key={p.id} href={`/post/${p.id}`} className="card">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={seo.heading.slice(0, 80)}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: 170,
                        objectFit: 'cover',
                        borderRadius: 10,
                        marginBottom: 10
                      }}
                    />
                  ) : null}
                  <p style={{ color: '#e2e8f0', fontSize: 14, margin: '0 0 6px' }}>
                    {seo.heading.length > 120 ? `${seo.heading.slice(0, 117)}...` : seo.heading}
                  </p>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>
                    {seo.authorName}
                    {seo.trackOrLocation ? ` • ${seo.trackOrLocation}` : ''}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {listings.length > 0 ? (
        <section>
          <h2 style={{ fontSize: 21, color: '#fff', marginBottom: 14 }}>
            Motorsports Classifieds
          </h2>
          <div className="grid">
            {listings.map((item) => {
              const title = pickStr(item, ['title', 'name'], 'Race Classified Listing');
              const price = pickStr(item, ['price', 'asking_price']);
              const img =
                pickStr(item, ['image_url', 'photo_url', 'cover_url']) ||
                pickArr(item, ['image_urls', 'photos'])[0];
              return (
                <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <Link href={`/classifieds/${item.id}`} style={{ display: 'block', marginBottom: 10 }}>
                    {img ? (
                      <img
                        src={img}
                        alt={title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: 165,
                          objectFit: 'cover',
                          borderRadius: 10,
                          marginBottom: 10
                        }}
                      />
                    ) : null}
                    <h3 style={{ margin: 0, color: '#fff', fontSize: 17 }}>{title}</h3>
                  </Link>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {price ? (
                      <Link href={`/classifieds/${item.id}`} style={{ color: '#4ade80', fontWeight: 700 }}>
                        ${price}
                      </Link>
                    ) : (
                      <Link href={`/classifieds/${item.id}`} style={{ color: '#94a3b8', fontSize: 13 }}>
                        Contact Seller
                      </Link>
                    )}
                    <AppGateCta compact deepPath={`/classifieds/${item.id}`} label="Message in App" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
