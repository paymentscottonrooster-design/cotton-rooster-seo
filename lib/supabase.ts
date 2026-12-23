import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://avutryzsfnsoxtagcotp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cottonrooster.com'
)
  .trim()
  .replace(/\/+$/, '');

export const SITE_URL =
  rawSiteUrl === 'https://cottonrooster.com'
    ? 'https://www.cottonrooster.com'
    : rawSiteUrl;

export function getSupabase() {
  if (!supabaseAnonKey) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...(init || {}), next: { revalidate: 300 } } as RequestInit)
    }
  });
}

export function slugifyTrack(name: string, id?: string): string {
  const base = (name || 'track')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || String(id || 'track');
}

export function pickStr(
  row: Record<string, any> | null | undefined,
  keys: string[],
  fallback = ''
): string {
  if (!row) return fallback;
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
    if (typeof v === 'number') return String(v);
  }
  return fallback;
}

export function pickArr(
  row: Record<string, any> | null | undefined,
  keys: string[]
): string[] {
  if (!row) return [];
  for (const k of keys) {
    const v = row[k];
    if (Array.isArray(v) && v.length > 0) {
      return v
        .filter((x) => typeof x === 'string' && x.trim().length > 0)
        .map((x) => x.trim());
    }
  }
  return [];
}

export function safeDate(value: unknown, fallback = new Date()): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return fallback;
}

export function safeIsoDate(value: unknown): string {
  return safeDate(value).toISOString();
}

export function extractMuxPlaybackId(url: string): string {
  if (!url) return '';
  const streamMatch = url.match(/stream\.mux\.com\/([a-zA-Z0-9_-]+)(?:\.m3u8)?/i);
  if (streamMatch?.[1]) return streamMatch[1];
  const playerMatch = url.match(/player\.mux\.com\/(?:watch\/)?([a-zA-Z0-9_-]+)/i);
  if (playerMatch?.[1]) return playerMatch[1];
  const imageMatch = url.match(/image\.mux\.com\/([a-zA-Z0-9_-]+)\//i);
  if (imageMatch?.[1]) return imageMatch[1];
  return '';
}

export function isVideoAssetUrl(url: string): boolean {
  if (!url) return false;
  if (extractMuxPlaybackId(url) && !/image\.mux\.com/i.test(url)) return true;
  return /\.(m3u8|mp4|mov|webm|m4v|ogv)(?:[?#].*)?$/i.test(url);
}

export function resolvePostVideoUrl(post: Record<string, any> | null | undefined): string {
  if (!post) return '';
  const directVideo = pickStr(post, ['video_url']);
  if (directVideo && /^https?:\/\//i.test(directVideo)) return directVideo;

  const singleMedia = pickStr(post, ['media_url']);
  if (singleMedia && /^https?:\/\//i.test(singleMedia) && isVideoAssetUrl(singleMedia)) {
    return singleMedia;
  }

  for (const candidate of pickArr(post, ['media_urls'])) {
    if (/^https?:\/\//i.test(candidate) && isVideoAssetUrl(candidate)) {
      return candidate;
    }
  }
  return '';
}

export function resolvePostImages(post: Record<string, any> | null | undefined): string[] {
  if (!post) return [];
  const rawCandidates = [
    pickStr(post, ['thumbnail_url']),
    pickStr(post, ['image_url']),
    pickStr(post, ['photo_url']),
    ...pickArr(post, ['image_urls']),
    pickStr(post, ['media_url']),
    ...pickArr(post, ['media_urls'])
  ];
  return [
    ...new Set(
      rawCandidates.filter(
        (u) => Boolean(u) && /^https?:\/\//i.test(u) && !isVideoAssetUrl(u)
      )
    )
  ];
}

export function resolvePostThumbnailUrl(
  post: Record<string, any> | null | undefined
): string {
  const images = resolvePostImages(post);
  if (images.length > 0) return images[0];

  const videoUrl = resolvePostVideoUrl(post);
  const muxId = extractMuxPlaybackId(videoUrl);
  if (muxId) {
    return `https://image.mux.com/${muxId}/thumbnail.jpg?width=1280`;
  }
  return '';
}

export function resolvePostEmbedUrl(
  post: Record<string, any> | null | undefined
): string {
  const videoUrl = resolvePostVideoUrl(post);
  const muxId = extractMuxPlaybackId(videoUrl);
  if (muxId) {
    return `https://player.mux.com/${muxId}`;
  }
  return '';
}

export function resolvePostDurationSeconds(
  post: Record<string, any> | null | undefined
): number | null {
  if (!post) return null;
  for (const key of ['duration_seconds', 'video_duration_seconds', 'video_duration', 'duration']) {
    const raw = post[key];
    const num = typeof raw === 'number' ? raw : Number(raw);
    if (Number.isFinite(num) && num >= 1 && num <= 28800) {
      return Math.round(num);
    }
  }
  return null;
}

export function formatIsoDuration(seconds: number | null): string | undefined {
  if (!seconds || seconds < 1) return undefined;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  return `PT${hrs > 0 ? `${hrs}H` : ''}${mins > 0 ? `${mins}M` : ''}${secs}S`;
}

export function isSystemProfileUpdatePost(
  post: Record<string, any> | null | undefined
): boolean {
  if (!post) return false;
  if (resolvePostVideoUrl(post)) return false;
  const text = pickStr(post, ['content', 'caption', 'body', 'title'])
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return (
    text === 'updated their profile picture' ||
    text === 'updated their profile picture.' ||
    text === 'updated their cover photo' ||
    text === 'updated their cover photo.'
  );
}

export function isPublicPostAllowedOnWeb(
  post: Record<string, any> | null | undefined
): boolean {
  if (!post || !post.id) return false;
  if (post.is_hidden === true || post.is_archived === true) return false;

  const privacy = String(post.privacy || 'public').toLowerCase().trim();
  if (privacy && !['public', 'everyone', 'anyone'].includes(privacy)) {
    return false;
  }

  const modStatus = String(post.moderation_status || '').toLowerCase().trim();
  if (['rejected', 'removed', 'blocked', 'hidden', 'deleted'].includes(modStatus)) {
    return false;
  }

  if (post.expires_at) {
    const exp = new Date(post.expires_at);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) {
      return false;
    }
  }

  return true;
}

export function isPublicIndexablePost(
  post: Record<string, any> | null | undefined
): boolean {
  return isPublicPostAllowedOnWeb(post) && !isSystemProfileUpdatePost(post);
}

export interface PostSeoCopy {
  metaTitle: string;
  heading: string;
  description: string;
  rawCaption: string;
  authorName: string;
  trackOrLocation: string;
  category: string;
  dateLabel: string;
}

export function buildPostSeoCopy(post: Record<string, any>): PostSeoCopy {
  const rawCaption = pickStr(post, ['content', 'caption', 'body', 'title'])
    .replace(/\s+/g, ' ')
    .trim();
  const authorName = pickStr(post, ['author_name', 'driver_name', 'username'], 'Cotton Rooster Racer');
  const trackOrLocation = pickStr(post, ['track_name', 'check_in_track', 'location_city']);
  const category = pickStr(post, ['category_tag', 'post_category']);
  const createdDate = safeDate(post.created_at);
  const dateLabel = createdDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const isVideo = Boolean(resolvePostVideoUrl(post));
  const shortId = String(post.id || '').slice(0, 6);

  let heading = '';
  let metaTitle = '';

  if (rawCaption) {
    const snippet = rawCaption.length > 68 ? `${rawCaption.slice(0, 65).trimEnd()}...` : rawCaption;
    heading = rawCaption.length > 110 ? `${rawCaption.slice(0, 107).trimEnd()}...` : rawCaption;
    const contextSuffix = trackOrLocation
      ? ` — ${authorName} at ${trackOrLocation}`
      : ` — ${authorName}`;
    metaTitle =
      snippet.length + contextSuffix.length <= 92
        ? `${snippet}${contextSuffix}`
        : `${snippet} — ${authorName}`.slice(0, 92);
  } else {
    const kind = isVideo ? 'Short-Track Racing Video' : 'Trackside Racing Photo';
    const where = trackOrLocation ? ` at ${trackOrLocation}` : '';
    const cat = category ? ` (${category})` : '';
    heading = `${authorName}${where}${cat} — ${kind}`;
    metaTitle = `${authorName}${where} — ${kind} (${dateLabel}${shortId ? ` #${shortId}` : ''})`.slice(
      0,
      92
    );
  }

  const contextSentence = isVideo
    ? `Watch short-track racing video posted by ${authorName}${trackOrLocation ? ` from ${trackOrLocation}` : ''}${category ? ` in ${category}` : ''} on Cotton Rooster (${dateLabel}).`
    : `View trackside motorsports post by ${authorName}${trackOrLocation ? ` at ${trackOrLocation}` : ''} on Cotton Rooster (${dateLabel}).`;

  const description = rawCaption
    ? `${rawCaption} — ${contextSentence}`.slice(0, 240)
    : contextSentence;

  return {
    metaTitle,
    heading,
    description,
    rawCaption,
    authorName,
    trackOrLocation,
    category,
    dateLabel
  };
}

export async function fetchAllApprovedTracks(): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from('tracks')
    .select('*')
    .order('name', { ascending: true })
    .limit(500);
  return (data || []).filter(
    (t) => t.is_approved !== false && (t.status ? t.status === 'approved' : true)
  );
}

export async function fetchTrackBySlugOrId(slug: string): Promise<Record<string, any> | null> {
  const tracks = await fetchAllApprovedTracks();
  const decoded = decodeURIComponent(slug).toLowerCase();
  return (
    tracks.find((t) => String(t.id).toLowerCase() === decoded) ||
    tracks.find((t) => slugifyTrack(t.name, t.id) === decoded) ||
    null
  );
}

export async function fetchTrackSchedules(trackId: string): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];
  for (const table of ['track_schedules', 'track_race_schedules', 'race_schedules', 'track_events']) {
    const { data, error } = await sb.from(table).select('*').eq('track_id', trackId).limit(200);
    if (!error && data) {
      return [...data].sort((a, b) => {
        const da = pickStr(a, ['event_date', 'race_date', 'start_date', 'date', 'scheduled_date']);
        const db = pickStr(b, ['event_date', 'race_date', 'start_date', 'date', 'scheduled_date']);
        return da.localeCompare(db);
      });
    }
  }
  return [];
}

export async function fetchTrackRules(trackId: string): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from('track_class_rules')
    .select('*')
    .eq('track_id', trackId)
    .order('class_name', { ascending: true });
  return (data || []).filter((r) => !r.status || r.status === 'approved');
}

export async function fetchPublicPosts(limit = 40): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const fetchLimit = Math.min(Math.max(limit * 3, 60), 600);
  for (const table of ['posts', 'feed_posts', 'social_posts']) {
    const { data, error } = await sb
      .from(table)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(fetchLimit);
    if (!error && data) {
      return data.filter(isPublicIndexablePost).slice(0, limit);
    }
  }
  return [];
}

export async function fetchPublicVideoPosts(limit = 100): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];

  const byId = new Map<string, Record<string, any>>();

  const { data: videoRows, error: videoErr } = await sb
    .from('posts')
    .select('*')
    .not('video_url', 'is', null)
    .neq('video_url', '')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit * 2, 80), 1000));

  if (!videoErr && videoRows) {
    for (const row of videoRows) {
      if (
        isPublicIndexablePost(row) &&
        Boolean(resolvePostVideoUrl(row)) &&
        Boolean(resolvePostThumbnailUrl(row))
      ) {
        byId.set(String(row.id), row);
      }
    }
  }

  if (byId.size < limit) {
    const recent = await fetchPublicPosts(Math.min(Math.max(limit * 2, 120), 500));
    for (const row of recent) {
      const id = String(row.id);
      if (
        !byId.has(id) &&
        isPublicIndexablePost(row) &&
        Boolean(resolvePostVideoUrl(row)) &&
        Boolean(resolvePostThumbnailUrl(row))
      ) {
        byId.set(id, row);
      }
    }
  }

  return [...byId.values()]
    .sort((a, b) => safeDate(b.created_at).getTime() - safeDate(a.created_at).getTime())
    .slice(0, limit);
}

export async function fetchPostById(id: string): Promise<Record<string, any> | null> {
  const sb = getSupabase();
  if (!sb || !id) return null;
  for (const table of ['posts', 'feed_posts', 'social_posts']) {
    const { data, error } = await sb.from(table).select('*').eq('id', id).maybeSingle();
    if (!error && data) return data;
  }
  return null;
}

export async function fetchPublicClassifieds(limit = 40): Promise<Record<string, any>[]> {
  const sb = getSupabase();
  if (!sb) return [];
  for (const table of ['listings', 'classifieds', 'marketplace_listings', 'classified_listings']) {
    const { data, error } = await sb
      .from(table)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (!error && data) {
      return data.filter((item) => item.is_hidden !== true);
    }
  }
  return [];
}

export async function fetchClassifiedById(id: string): Promise<Record<string, any> | null> {
  const sb = getSupabase();
  if (!sb || !id) return null;
  for (const table of ['listings', 'classifieds', 'marketplace_listings', 'classified_listings']) {
    const { data, error } = await sb.from(table).select('*').eq('id', id).maybeSingle();
    if (!error && data) return data;
  }
  return null;
}
