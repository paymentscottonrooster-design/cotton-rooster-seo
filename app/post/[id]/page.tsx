import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SITE_URL,
  buildPostSeoCopy,
  extractMuxPlaybackId,
  fetchPostById,
  formatIsoDuration,
  isPublicPostAllowedOnWeb,
  isSystemProfileUpdatePost,
  resolvePostDurationSeconds,
  resolvePostEmbedUrl,
  resolvePostImages,
  resolvePostThumbnailUrl,
  resolvePostVideoUrl,
  safeIsoDate
} from '@/lib/supabase';
import { AppGateCta } from '@/components/AppGateCta';

export const revalidate = 300;

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const post = await fetchPostById(params.id);
  if (!post || !isPublicPostAllowedOnWeb(post)) {
    return {
      title: 'Post Not Found',
      robots: { index: false, follow: false }
    };
  }

  const seo = buildPostSeoCopy(post);
  const videoUrl = resolvePostVideoUrl(post);
  const embedUrl = resolvePostEmbedUrl(post);
  const thumb = resolvePostThumbnailUrl(post);
  const url = `${SITE_URL}/post/${post.id}`;
  const isThinSystemPost = isSystemProfileUpdatePost(post);

  return {
    title: seo.metaTitle,
    description: seo.description.slice(0, 160),
    alternates: { canonical: url },
    robots: isThinSystemPost
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1
          }
        },
    openGraph: {
      title: seo.metaTitle,
      description: seo.description.slice(0, 160),
      url,
      type: videoUrl ? 'video.other' : 'article',
      ...(thumb ? { images: [{ url: thumb, width: 1280, height: 720, alt: seo.heading }] } : {}),
      ...(videoUrl ? { videos: [{ url: embedUrl || videoUrl }] } : {})
    },
    twitter: {
      card: thumb ? 'summary_large_image' : 'summary',
      title: seo.metaTitle,
      description: seo.description.slice(0, 160),
      ...(thumb ? { images: [thumb] } : {})
    }
  };
}

export default async function PostDetailPage({ params }: { params: { id: string } }) {
  const post = await fetchPostById(params.id);
  if (!post || !isPublicPostAllowedOnWeb(post)) notFound();

  const seo = buildPostSeoCopy(post);
  const videoUrl = resolvePostVideoUrl(post);
  const muxPlaybackId = extractMuxPlaybackId(videoUrl);
  const embedUrl = resolvePostEmbedUrl(post);
  const thumb = resolvePostThumbnailUrl(post);
  const images = resolvePostImages(post);
  const uploadDate = safeIsoDate(post.created_at);
  const isoDuration = formatIsoDuration(resolvePostDurationSeconds(post));
  const pageUrl = `${SITE_URL}/post/${post.id}`;

  const jsonLd = videoUrl
    ? {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: seo.metaTitle,
        description: seo.description,
        thumbnailUrl: thumb ? [thumb] : [`${SITE_URL}/logo.png`],
        uploadDate,
        ...(isoDuration ? { duration: isoDuration } : {}),
        contentUrl: videoUrl,
        ...(embedUrl ? { embedUrl } : {}),
        author: {
          '@type': 'Person',
          name: seo.authorName
        },
        publisher: {
          '@type': 'Organization',
          name: 'Cotton Rooster',
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/logo.png`,
            width: 512,
            height: 512
          }
        }
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'SocialMediaPosting',
        headline: seo.metaTitle,
        articleBody: seo.description,
        datePublished: uploadDate,
        author: {
          '@type': 'Person',
          name: seo.authorName
        },
        ...(images.length > 0 ? { image: images } : {}),
        url: pageUrl
      };

  return (
    <article style={{ maxWidth: 740, margin: '0 auto' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div style={{ marginBottom: 14 }}>
        <Link href="/videos" style={{ fontSize: 13, color: '#60a5fa', fontWeight: 600 }}>
          ← All Racer Videos &amp; Highlights
        </Link>
      </div>

      <div className="card">
        {videoUrl ? (
          muxPlaybackId ? (
            <div
              style={{
                width: '100%',
                borderRadius: 12,
                overflow: 'hidden',
                marginBottom: 16,
                background: '#000'
              }}
            >
              <iframe
                src={`https://player.mux.com/${muxPlaybackId}?title=0&accent-color=%23ef4444`}
                title={seo.heading}
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  minHeight: 320,
                  border: 'none',
                  display: 'block',
                  background: '#000'
                }}
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                allowFullScreen
              />
            </div>
          ) : (
            <video
              src={videoUrl}
              poster={thumb || undefined}
              controls
              playsInline
              preload="metadata"
              style={{
                width: '100%',
                maxHeight: '75vh',
                borderRadius: 12,
                marginBottom: 16,
                background: '#000',
                display: 'block'
              }}
            />
          )
        ) : (
          images.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={seo.heading.slice(0, 80)}
              style={{ width: '100%', borderRadius: 12, marginBottom: 12 }}
            />
          ))
        )}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <span className="pill">🏁 {seo.authorName}</span>
          {seo.trackOrLocation ? <span className="pill">📍 {seo.trackOrLocation}</span> : null}
          {seo.category ? <span className="pill">{seo.category}</span> : null}
          <time
            dateTime={uploadDate}
            className="pill"
            style={{ color: '#cbd5e1', fontWeight: 500 }}
          >
            {seo.dateLabel}
          </time>
        </div>

        <h1 style={{ fontSize: 22, color: '#fff', lineHeight: 1.4, margin: '0 0 10px' }}>
          {seo.heading}
        </h1>

        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.6, margin: '0 0 18px', whiteSpace: 'pre-wrap' }}>
          {seo.rawCaption || seo.description}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <AppGateCta compact deepPath={`/post/${post.id}`} label="💬 Comment in App" />
          <AppGateCta compact deepPath={`/post/${post.id}`} label="🏁 Follow Driver in App" />
        </div>
      </div>
    </article>
  );
}
