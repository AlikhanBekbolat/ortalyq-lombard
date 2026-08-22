"use client";

import { supabaseBrowser } from "@/lib/supabase/client";

const BUCKET = "lot-images";
const MAX_FILE_BYTES = 8 * 1024 * 1024;

export interface UploadImagesResult {
  urls: string[];
  error?: string;
}

/** Uploads files directly from the browser to Supabase Storage (bypasses the
 * server, so it isn't limited by Vercel's ~4.5MB Server Action body cap). */
export async function uploadImages(files: File[], prefix: string): Promise<UploadImagesResult> {
  const urls: string[] = [];

  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      return { urls, error: `Файл "${file.name}" больше 8 МБ.` };
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${prefix}/${crypto.randomUUID()}.${ext}`;

    let error: { name?: string; message: string } | null = null;
    try {
      const result = await supabaseBrowser.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type || undefined });
      error = result.error;
    } catch (e) {
      error = { name: e instanceof Error ? e.name : undefined, message: e instanceof Error ? e.message : String(e) };
    }

    if (error) {
      return { urls, error: `Не удалось загрузить фото: [${error.name ?? "?"}] ${error.message}` };
    }

    const { data } = supabaseBrowser.storage.from(BUCKET).getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return { urls };
}
