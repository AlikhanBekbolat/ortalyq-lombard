"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/format";

export interface SubmitLotRequestResult {
  ok: boolean;
  error?: string;
}

const MAX_IMAGES = 6;

export async function submitLotRequest(formData: FormData): Promise<SubmitLotRequestResult> {
  const clientName = String(formData.get("client_name") ?? "").trim();
  const phoneRaw = String(formData.get("client_phone") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrls = formData.getAll("image_urls").map(String).filter(Boolean);

  if (!clientName) return { ok: false, error: "Укажите имя." };
  if (!title) return { ok: false, error: "Укажите название лота." };

  const phone = normalizePhone(phoneRaw);
  if (!phone) return { ok: false, error: "Введите корректный номер WhatsApp (KZ)." };

  if (imageUrls.length > MAX_IMAGES) {
    return { ok: false, error: `Можно загрузить не более ${MAX_IMAGES} фото.` };
  }

  const supabase = createServerSupabaseClient();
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
