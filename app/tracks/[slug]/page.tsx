import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  SITE_URL,
  fetchTrackBySlugOrId,
  fetchTrackRules,
  fetchTrackSchedules,
  pickArr,
  pickStr,
  slugifyTrack
} from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const track = await fetchTrackBySlugOrId(params.slug);
  if (!track) return { title: 'Track Not Found' };
  const region = pickStr(track, ['city_region', 'location_name']);
  const title = `${track.name}${region ? ` (${region})` : ''} — Race Schedule & Class Rules`;
  const description =
    pickStr(track, ['description']) ||
    `Upcoming race dates, gate times, and class tech rules for ${track.name}${region ? ` in ${region}` : ''} on Cotton Rooster.`;
  const image = pickStr(track, ['cover_url', 'image_url']);
  const canonical = `${SITE_URL}/tracks/${slugifyTrack(track.name, track.id)}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      ...(image ? { images: [{ url: image }] } : {})
    }
  };
}

export default async function TrackDetailPage({ params }: { params: { slug: string } }) {
  const track = await fetchTrackBySlugOrId(params.slug);
  if (!track) notFound();

  const [schedules, rules] = await Promise.all([
    fetchTrackSchedules(String(track.id)),
    fetchTrackRules(String(track.id))
  ]);

  const slug = slugifyTrack(track.name, track.id);
  const trackUrl = `${SITE_URL}/tracks/${slug}`;
  const region = pickStr(track, ['city_region', 'location_name']);
  const cover = pickStr(track, ['cover_url', 'image_url']);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SportsActivityLocation',
        '@id': `${trackUrl}#venue`,
        name: track.name,
        url: trackUrl,
        description: pickStr(track, ['description']),
        ...(cover ? { image: cover } : {}),
        ...(region ? { address: { '@type': 'PostalAddress', addressLocality: region } } : {}),
        ...(track.lat && track.lng
          ? { geo: { '@type': 'GeoCoordinates', latitude: track.lat, longitude: track.lng } }
          : {})
      },
      ...schedules.map((ev, idx) => {
        const startDate = pickStr(ev, [
          'event_date',
          'race_date',
          'start_date',
          'date',
          'scheduled_date'
        ]);
        const endDate = pickStr(ev, ['end_date', 'finish_date'], startDate);
        const evName = pickStr(
          ev,
          ['title', 'event_name', 'event_title', 'name', 'race_name'],
          `${track.name} Race Event`
        );
        return {
          '@type': 'SportsEvent',
          '@id': `${trackUrl}#event-${ev.id || idx}`,
          name: `${track.name} — ${evName}`,
          startDate,
          ...(endDate ? { endDate } : {}),
          eventStatus: 'https://schema.org/EventScheduled',
          location: { '@id': `${trackUrl}#venue` },
          description: pickStr(ev, ['notes', 'description', 'details'], `Race event at ${track.name}`),
          url: trackUrl
        };
      })
    ]
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {cover ? (
        <img
          src={cover}
          alt={track.name}
          style={{
            width: '100%',
            maxHeight: 300,
            objectFit: 'cover',
            borderRadius: 16,
            marginBottom: 20
          }}
        />
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        {track.surface ? <span className="pill">{track.surface}</span> : null}
        {track.track_type ? <span className="pill">{track.track_type}</span> : null}
        {track.track_length ? <span className="pill">{track.track_length}</span> : null}
        {region ? <span className="pill">📍 {region}</span> : null}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 30, color: '#fff' }}>{track.name}</h1>
          {track.description ? (
            <p style={{ color: '#94a3b8', maxWidth: 760, margin: 0, lineHeight: 1.55 }}>
              {track.description}
            </p>
          ) : null}
        </div>
        <AppGateCta compact deepPath={`/tracks/${track.id}`} label="+ Add to My Race Sched" />
      </div>

      <section style={{ marginTop: 28 }}>
        <h2 style={{ color: '#fff', fontSize: 22, marginBottom: 14 }}>
          Upcoming Race Schedule ({schedules.length})
        </h2>
        {schedules.length === 0 ? (
          <div className="card" style={{ color: '#94a3b8' }}>
            No race dates posted yet. Have the schedule poster? Upload it in the Cotton Rooster app!
          </div>
        ) : (
          <div className="grid">
            {schedules.map((ev, i) => {
              const dateStr = pickStr(ev, [
                'event_date',
                'race_date',
                'start_date',
                'date',
                'scheduled_date'
              ]);
              const title = pickStr(
                ev,
                ['title', 'event_name', 'event_title', 'name', 'race_name'],
                'Race Weekend'
              );
              const notes = pickStr(ev, ['notes', 'description', 'details']);
              const gates = pickStr(ev, ['gate_time', 'gates_time', 'gates_open'], 'TBA');
              const racing = pickStr(ev, ['race_time', 'racing_time', 'start_time'], 'TBA');
              return (
                <div key={ev.id || i} className="card">
                  <div style={{ color: '#f87171', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                    {dateStr.slice(0, 10)}
                  </div>
                  <h3 style={{ margin: '0 0 6px', color: '#fff', fontSize: 17 }}>{title}</h3>
                  <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>
                    Gates: {gates} • Racing: {racing}
                  </div>
                  {notes ? (
                    <div style={{ color: '#cbd5e1', fontSize: 13, marginBottom: 12 }}>{notes}</div>
                  ) : null}
                  <AppGateCta compact deepPath={`/tracks/${track.id}`} label="+ My Sched in App" />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section style={{ marginTop: 36 }}>
        <h2 style={{ color: '#fff', fontSize: 22, marginBottom: 14 }}>
          Track Class Rules &amp; Tech Specs ({rules.length})
        </h2>
        {rules.length === 0 ? (
          <div className="card" style={{ color: '#94a3b8' }}>
            No division rulebooks uploaded yet. Add class rules in the Cotton Rooster app.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {rules.map((r) => {
              const specs =
                r.quick_specs && typeof r.quick_specs === 'object'
                  ? Object.entries(r.quick_specs as Record<string, any>)
                  : [];
              const ruleImgs = pickArr(r, ['rule_image_urls']);
              return (
                <details key={r.id} className="card" open>
                  <summary
                    style={{
                      cursor: 'pointer',
                      fontWeight: 700,
                      color: '#fff',
                      fontSize: 17
                    }}
                  >
                    🏁 {r.class_name} {r.season_year ? `• ${r.season_year} Rules` : ''}
                  </summary>
                  {specs.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                      {specs.map(([k, v]) => (
                        <span key={k} className="pill">
                          <span style={{ color: '#93c5fd' }}>{k.replace(/_/g, ' ')}:</span>{' '}
                          {String(v)}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {ruleImgs.length > 0 ? (
                    <div className="grid" style={{ marginTop: 12 }}>
                      {ruleImgs.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`${r.class_name} Rule Sheet Page ${idx + 1}`}
                          style={{ width: '100%', borderRadius: 8 }}
                        />
                      ))}
                    </div>
                  ) : null}
                  {r.notes ? <div className="rule-box">{r.notes}</div> : null}
                </details>
              );
            })}
          </div>
        )}
      </section>
    </article>
  );
}
