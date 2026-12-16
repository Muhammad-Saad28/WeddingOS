import { createClient } from './client';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function validateImageFile(file: File, maxMb: number): string | null {
  if (!file || file.size === 0) return 'File is empty.';
  if (!ALLOWED_TYPES.has(file.type)) {
    return 'Unsupported format. Please upload a JPEG, PNG, or WebP image.';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `File exceeds ${maxMb} MB limit.`;
  }
  return null;
}

export async function uploadBusinessImage(params: {
  bucket: 'business-assets' | 'business-portfolios';
  userId: string;
  folder: 'logo' | 'cover' | 'portfolio';
  file: File;
  maxMb: number;
}): Promise<{ ok: true; path: string; publicUrl: string } | { ok: false; error: string }> {
  const errMsg = validateImageFile(params.file, params.maxMb);
  if (errMsg) return { ok: false, error: errMsg };

  const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${params.userId}/${params.folder}/${Date.now()}-${safeName}`;
  const supabase = createClient();

  const { error } = await supabase.storage.from(params.bucket).upload(path, params.file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) return { ok: false, error: error.message };

  const { data } = supabase.storage.from(params.bucket).getPublicUrl(path);
  return { ok: true, path, publicUrl: data.publicUrl };
}

export async function deleteStorageObject(
  bucket: 'business-assets' | 'business-portfolios',
  path: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
