import type { MetadataRoute } from 'next';
import {
  SITE_URL,
  fetchAllApprovedTracks,
  fetchPublicClassifieds,
  fetchPublicPosts,
  fetchPublicVideoPosts,
  safeDate,
  slugifyTrack
} from '@/lib/supabase';

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tracks, videoPosts, recentPosts, listings] = await Promise.all([
    fetchAllApprovedTracks(),
    fetchPublicVideoPosts(300),
    fetchPublicPosts(200),
    fetchPublicClassifieds(200)
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0
    },
    {
      url: `${SITE_URL}/videos`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9
    }
  ];

  for (const t of tracks) {
    entries.push({
      url: `${SITE_URL}/tracks/${slugifyTrack(t.name, t.id)}`,
      lastModified: safeDate(t.updated_at || t.created_at),
      changeFrequency: 'daily',
      priority: 0.9
    });
  }

  const seenPostIds = new Set<string>();
  for (const p of [...videoPosts, ...recentPosts]) {
    const id = String(p.id || '');
    if (!id || seenPostIds.has(id)) continue;
    seenPostIds.add(id);
    entries.push({
      url: `${SITE_URL}/post/${id}`,
      lastModified: safeDate(p.updated_at || p.created_at),
      changeFrequency: 'weekly',
      priority: 0.8
    });
  }

  for (const item of listings) {
    entries.push({
      url: `${SITE_URL}/classifieds/${item.id}`,
      lastModified: safeDate(item.updated_at || item.created_at),
      changeFrequency: 'daily',
      priority: 0.8
    });
  }

  return entries;
}
