import Link from 'next/link';
import {
  fetchAllApprovedTracks,
  fetchPublicClassifieds,
  fetchPublicPosts,
  pickArr,
  pickStr,
  slugifyTrack
} from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export default async function HomePage() {
  const [tracks, posts, listings] = await Promise.all([
    fetchAllApprovedTracks(),
    fetchPublicPosts(12),
    fetchPublicClassifieds(12)
  ]);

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

      {posts.length > 0 ? (
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 21, color: '#fff', marginBottom: 14 }}>
            Latest Racer Videos &amp; Trackside Photos
          </h2>
          <div className="grid">
            {posts.map((p) => {
              const caption = pickStr(p, ['content', 'caption', 'body', 'title'], 'Cotton Rooster Highlight');
              const media =
                pickStr(p, ['thumbnail_url', 'image_url', 'photo_url', 'media_url']) ||
                pickArr(p, ['image_urls', 'media_urls'])[0];
              const video = pickStr(p, ['video_url']);
              return (
                <Link key={p.id} href={`/post/${p.id}`} className="card">
                  {media ? (
                    <img
                      src={media}
                      alt={caption.slice(0, 80)}
                      style={{
                        width: '100%',
                        height: 170,
                        objectFit: 'cover',
                        borderRadius: 10,
                        marginBottom: 10
                      }}
                    />
                  ) : null}
                  {video ? <span className="pill">▶ Video Clip</span> : null}
                  <p style={{ color: '#e2e8f0', fontSize: 14, marginTop: 8 }}>
                    {caption.length > 120 ? `${caption.slice(0, 120)}...` : caption}
                  </p>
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
                <Link key={item.id} href={`/classifieds/${item.id}`} className="card">
                  {img ? (
                    <img
                      src={img}
                      alt={title}
                      style={{
                        width: '100%',
                        height: 165,
                        objectFit: 'cover',
                        borderRadius: 10,
                        marginBottom: 10
                      }}
                    />
                  ) : null}
                  <h3 style={{ margin: '0 0 6px', color: '#fff', fontSize: 17 }}>{title}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {price ? (
                      <span style={{ color: '#4ade80', fontWeight: 700 }}>${price}</span>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: 13 }}>Contact Seller</span>
                    )}
                    <AppGateCta compact deepPath={`/classifieds/${item.id}`} label="Message in App" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
