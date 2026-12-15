import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) as string | undefined;

const ACTIVE_GYM_STORAGE_KEY = 'ct_active_gym_id';

function resolveGymIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('academia') || params.get('gym') || '').trim();
    if (!raw) return null;
    // Allow safe slug / tenant IDs only
    const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    return clean || null;
  } catch {
    return null;
  }
}

export function setActiveGymId(gymId: string): void {
  try {
    localStorage.setItem(ACTIVE_GYM_STORAGE_KEY, gymId || 'gym-default');
  } catch {
    // ignore storage errors
  }
}

export function getActiveGymId(): string {
  const fromUrl = resolveGymIdFromUrl();
  if (fromUrl) {
    setActiveGymId(fromUrl);
    return fromUrl;
  }
  try {
    return localStorage.getItem(ACTIVE_GYM_STORAGE_KEY) || 'gym-default';
  } catch {
    return 'gym-default';
  }
}

/**
 * Returns the app_settings primary key for the active gym.
 * Keeps 'default' for the primary gym ('gym-default') so existing data is 100% preserved,
 * and uses the unique gymId for every additional academy tenant.
 */
export function getGymSettingsRowId(): string {
  const gid = getActiveGymId();
  return gid === 'gym-default' ? 'default' : gid;
}

/** Generates the exclusive access link for any gym tenant. */
export function buildGymShareUrl(gymId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://crosstraining-coach.vercel.app';
  if (!gymId || gymId === 'gym-default') return origin;
  return `${origin}/?academia=${encodeURIComponent(gymId)}`;
}

const initialActiveGymId = getActiveGymId();

export const isCloudEnabled = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isCloudEnabled
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      global: {
        headers: {
          'x-gym-id': initialActiveGymId,
        },
      },
    })
  : null;

/**
 * Uploads a real gym machine photo/video to Supabase Storage ('exercise-media' bucket)
 * and returns the public CDN URL. Returns null if cloud is not configured or upload fails.
 */
export async function uploadExerciseMediaToCloud(
  file: File,
  exerciseId: string
): Promise<string | null> {
  if (!supabase) return null;
  try {
    const ext =
      file.name.split('.').pop()?.toLowerCase() ||
      (file.type.startsWith('video/') ? 'mp4' : 'jpg');
    const path = `${exerciseId}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('exercise-media')
      .upload(path, file, { upsert: true, contentType: file.type });

    if (error) return null;
    const { data } = supabase.storage.from('exercise-media').getPublicUrl(path);
    return data.publicUrl;
  } catch {
    return null;
  }
}
