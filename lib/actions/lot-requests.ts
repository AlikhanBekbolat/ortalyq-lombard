"use server";

import { randomUUID } from "node:crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/format";
import { safeExt } from "@/lib/safeExt";

export interface SubmitLotRequestResult {
  ok: boolean;
  error?: string;
}

const BUCKET = "lot-images";
const MAX_IMAGES = 6;
const MAX_FILE_BYTES = 8 * 1024 * 1024;

export async function submitLotRequest(formData: FormData): Promise<SubmitLotRequestResult> {
  const clientName = String(formData.get("client_name") ?? "").trim();
  const phoneRaw = String(formData.get("client_phone") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);

  if (!clientName) return { ok: false, error: "Укажите имя." };
  if (!title) return { ok: false, error: "Укажите название лота." };

  const phone = normalizePhone(phoneRaw);
  if (!phone) return { ok: false, error: "Введите корректный номер WhatsApp (KZ)." };

  if (files.length > MAX_IMAGES) {
    return { ok: false, error: `Можно загрузить не более ${MAX_IMAGES} фото.` };
  }
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      return { ok: false, error: "Каждое фото должно быть не больше 8 МБ." };
    }
  }

  let supabase: ReturnType<typeof createServerSupabaseClient>;
  try {
    supabase = createServerSupabaseClient();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Не удалось подключиться к серверу." };
  }

  const imageUrls: string[] = [];

  for (const file of files) {
    const path = `requests/${randomUUID()}.${safeExt(file.name)}`;
    let uploadResult;
    try {
      uploadResult = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type || undefined });
    } catch (e) {
      return { ok: false, error: `Не удалось загрузить фото: ${e instanceof Error ? e.message : e}` };
    }

    if (uploadResult.error) {
      return { ok: false, error: `Не удалось загрузить фото: ${uploadResult.error.message}` };
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    imageUrls.push(data.publicUrl);
  }

  const { error } = await supabase.from("lot_requests").insert({
    client_name: clientName,
    client_phone: phone,
    title,
    description,
    images: imageUrls,
  });

  if (error) {
    return { ok: false, error: "Не удалось отправить заявку. Попробуйте ещё раз." };
  }

  return { ok: true };
}
