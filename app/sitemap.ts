import type { MetadataRoute } from 'next';
import {
  SITE_URL,
  fetchAllApprovedTracks,
  fetchPublicClassifieds,
  fetchPublicPosts,
  slugifyTrack
} from '@/lib/supabase';

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tracks, posts, listings] = await Promise.all([
    fetchAllApprovedTracks(),
    fetchPublicPosts(200),
    fetchPublicClassifieds(200)
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0
    }
  ];

  for (const t of tracks) {
    entries.push({
      url: `${SITE_URL}/tracks/${slugifyTrack(t.name, t.id)}`,
      lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    });
  }

  for (const p of posts) {
    entries.push({
      url: `${SITE_URL}/post/${p.id}`,
      lastModified: p.created_at ? new Date(p.created_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7
    });
  }

  for (const item of listings) {
    entries.push({
      url: `${SITE_URL}/classifieds/${item.id}`,
      lastModified: item.created_at ? new Date(item.created_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.8
    });
  }

  return entries;
}
