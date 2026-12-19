import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, fetchPostById, pickArr, pickStr } from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const post = await fetchPostById(params.id);
  if (!post) return { title: 'Post Not Found' };
  const caption = pickStr(post, ['content', 'caption', 'body', 'title'], 'Cotton Rooster Racing Post');
  const title = caption.slice(0, 70);
  const thumb =
    pickStr(post, ['thumbnail_url', 'image_url', 'photo_url', 'media_url']) ||
    pickArr(post, ['image_urls', 'media_urls'])[0];
  const video = pickStr(post, ['video_url']);
  const url = `${SITE_URL}/post/${post.id}`;

  return {
    title,
    description: caption.slice(0, 160),
    alternates: { canonical: url },
    openGraph: {
      title,
      description: caption.slice(0, 160),
      url,
      type: video ? 'video.other' : 'article',
      ...(thumb ? { images: [{ url: thumb }] } : {}),
      ...(video ? { videos: [{ url: video }] } : {})
    }
  };
}

export default async function PostDetailPage({ params }: { params: { id: string } }) {
  const post = await fetchPostById(params.id);
  if (!post) notFound();

  const caption = pickStr(post, ['content', 'caption', 'body', 'title'], 'Cotton Rooster Racing Highlight');
  const video = pickStr(post, ['video_url']);
  const images = [
    ...new Set(
      [
        pickStr(post, ['image_url', 'photo_url', 'media_url', 'thumbnail_url']),
        ...pickArr(post, ['image_urls', 'media_urls'])
      ].filter(Boolean)
    )
  ];
  const created = pickStr(post, ['created_at'], new Date().toISOString());
  const pageUrl = `${SITE_URL}/post/${post.id}`;

  const jsonLd = video
    ? {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: caption.slice(0, 90),
        description: caption,
        thumbnailUrl: images.length > 0 ? images : [`${SITE_URL}/favicon.ico`],
        uploadDate: created,
        contentUrl: video,
        embedUrl: pageUrl
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'SocialMediaPosting',
        headline: caption.slice(0, 90),
        articleBody: caption,
        datePublished: created,
        ...(images[0] ? { image: images } : {}),
        url: pageUrl
      };

  return (
    <article style={{ maxWidth: 680, margin: '0 auto' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="card">
        {video ? (
          <video
            src={video}
            poster={images[0]}
            controls
            playsInline
            style={{ width: '100%', borderRadius: 12, marginBottom: 14, background: '#000' }}
          />
        ) : (
          images.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={caption.slice(0, 80)}
              style={{ width: '100%', borderRadius: 12, marginBottom: 12 }}
            />
          ))
        )}

        <h1 style={{ fontSize: 20, color: '#fff', lineHeight: 1.45, marginBottom: 16 }}>
          {caption}
        </h1>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <AppGateCta compact deepPath={`/post/${post.id}`} label="💬 Comment in App" />
          <AppGateCta compact deepPath={`/post/${post.id}`} label="🏁 Follow Driver in App" />
        </div>
      </div>
    </article>
  );
}
