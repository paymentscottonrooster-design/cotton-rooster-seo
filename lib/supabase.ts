import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://avutryzsfnsoxtagcotp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://cottonrooster.com'
).replace(/\/$/, '');

export function getSupabase() {
  if (!supabaseAnonKey) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false }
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

export function pickStr(row: Record<string, any> | null | undefined, keys: string[], fallback = ''): string {
  if (!row) return fallback;
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
    if (typeof v === 'number') return String(v);
  }
  return fallback;
}

export function pickArr(row: Record<string, any> | null | undefined, keys: string[]): string[] {
  if (!row) return [];
  for (const k of keys) {
    const v = row[k];
    if (Array.isArray(v) && v.length > 0) {
      return v.filter((x) => typeof x === 'string' && x.trim().length > 0);
    }
  }
  return [];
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
  for (const table of ['posts', 'feed_posts', 'social_posts']) {
    const { data, error } = await sb
      .from(table)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (!error && data) return data;
  }
  return [];
}

export async function fetchPostById(id: string): Promise<Record<string, any> | null> {
  const sb = getSupabase();
  if (!sb) return null;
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
    if (!error && data) return data;
  }
  return [];
}

export async function fetchClassifiedById(id: string): Promise<Record<string, any> | null> {
  const sb = getSupabase();
  if (!sb) return null;
  for (const table of ['listings', 'classifieds', 'marketplace_listings', 'classified_listings']) {
    const { data, error } = await sb.from(table).select('*').eq('id', id).maybeSingle();
    if (!error && data) return data;
  }
  return null;
}
