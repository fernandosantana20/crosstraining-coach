import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) as string | undefined;

export const isCloudEnabled = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isCloudEnabled
  ? createClient(supabaseUrl!, supabaseAnonKey!)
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
