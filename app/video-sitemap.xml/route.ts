import {
  SITE_URL,
  buildPostSeoCopy,
  fetchPublicVideoPosts,
  resolvePostDurationSeconds,
  resolvePostEmbedUrl,
  resolvePostThumbnailUrl,
  resolvePostVideoUrl,
  safeIsoDate
} from '@/lib/supabase';

export const revalidate = 900;

function escapeXml(input: string): string {
  return (input || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const videos = await fetchPublicVideoPosts(1000);

  const itemsXml = videos
    .map((post) => {
      const videoUrl = resolvePostVideoUrl(post);
      const thumbUrl = resolvePostThumbnailUrl(post);
      if (!videoUrl || !thumbUrl) return '';

      const seo = buildPostSeoCopy(post);
      const embedUrl = resolvePostEmbedUrl(post);
      const durationSec = resolvePostDurationSeconds(post);
      const pubDate = safeIsoDate(post.created_at);
      const watchUrl = `${SITE_URL}/post/${encodeURIComponent(String(post.id))}`;

      const playerTag =
        embedUrl && embedUrl !== watchUrl
          ? `\n      <video:player_loc>${escapeXml(embedUrl)}</video:player_loc>`
          : '';
      const durationTag =
        durationSec && durationSec > 0
          ? `\n      <video:duration>${durationSec}</video:duration>`
          : '';

      return `  <url>
    <loc>${escapeXml(watchUrl)}</loc>
    <video:video>
      <video:thumbnail_loc>${escapeXml(thumbUrl)}</video:thumbnail_loc>
      <video:title>${escapeXml(seo.metaTitle.slice(0, 100))}</video:title>
      <video:description>${escapeXml(seo.description.slice(0, 2048))}</video:description>
      <video:content_loc>${escapeXml(videoUrl)}</video:content_loc>${playerTag}
      <video:publication_date>${escapeXml(pubDate)}</video:publication_date>${durationTag}
      <video:family_friendly>yes</video:family_friendly>
      <video:live>no</video:live>
    </video:video>
  </url>`;
    })
    .filter(Boolean)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${itemsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=86400'
    }
  });
}
