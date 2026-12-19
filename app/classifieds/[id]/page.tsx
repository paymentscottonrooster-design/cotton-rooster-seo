import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, fetchClassifiedById, pickArr, pickStr } from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const item = await fetchClassifiedById(params.id);
  if (!item) return { title: 'Listing Not Found' };
  const title = pickStr(item, ['title', 'name'], 'Motorsports Classified');
  const desc = pickStr(item, ['description', 'details', 'notes'], `${title} for sale on Cotton Rooster.`);
  const img =
    pickStr(item, ['image_url', 'photo_url', 'cover_url']) ||
    pickArr(item, ['image_urls', 'photos'])[0];
  const url = `${SITE_URL}/classifieds/${item.id}`;

  return {
    title,
    description: desc.slice(0, 160),
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc.slice(0, 160),
      url,
      ...(img ? { images: [{ url: img }] } : {})
    }
  };
}

export default async function ClassifiedDetailPage({ params }: { params: { id: string } }) {
  const item = await fetchClassifiedById(params.id);
  if (!item) notFound();

  const title = pickStr(item, ['title', 'name'], 'Motorsports Classified');
  const desc = pickStr(item, ['description', 'details', 'notes']);
  const priceRaw = pickStr(item, ['price', 'asking_price']);
  const numericPrice = priceRaw.replace(/[^0-9.]/g, '');
  const currency = pickStr(item, ['currency'], 'CAD');
  const location = pickStr(item, ['location', 'city_region', 'city']);
  const images = [
    ...new Set(
      [
        pickStr(item, ['image_url', 'photo_url', 'cover_url']),
        ...pickArr(item, ['image_urls', 'photos'])
      ].filter(Boolean)
    )
  ];
  const pageUrl = `${SITE_URL}/classifieds/${item.id}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: title,
    description: desc || title,
    ...(images.length > 0 ? { image: images } : {}),
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      priceCurrency: currency,
      price: numericPrice || '0',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/UsedCondition'
    }
  };

  return (
    <article style={{ maxWidth: 760, margin: '0 auto' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="card">
        {images.map((src, idx) => (
          <img
            key={idx}
            src={src}
            alt={title}
            style={{ width: '100%', borderRadius: 12, marginBottom: 14 }}
          />
        ))}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          {location ? <span className="pill">📍 {location}</span> : null}
          {item.category ? <span className="pill">{item.category}</span> : null}
        </div>
        <h1 style={{ margin: '0 0 8px', color: '#fff', fontSize: 26 }}>{title}</h1>
        {priceRaw ? (
          <div style={{ fontSize: 22, fontWeight: 800, color: '#4ade80', marginBottom: 14 }}>
            ${priceRaw}
          </div>
        ) : null}
        {desc ? (
          <p style={{ color: '#cbd5e1', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{desc}</p>
        ) : null}
        <div style={{ marginTop: 18 }}>
          <AppGateCta
            compact
            deepPath={`/classifieds/${item.id}`}
            label="📩 Message Seller in Cotton Rooster"
          />
        </div>
      </div>
    </article>
  );
}
