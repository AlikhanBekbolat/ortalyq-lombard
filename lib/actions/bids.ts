"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/format";

export interface PlaceBidResult {
  ok: boolean;
  error?: string;
  currentPrice?: number;
}

const ERROR_MESSAGES: Record<string, string> = {
  NAME_REQUIRED: "Укажите имя.",
  PHONE_REQUIRED: "Укажите номер телефона.",
  INVALID_AMOUNT: "Введите корректную сумму ставки.",
  LOT_NOT_FOUND: "Лот не найден.",
  LOT_NOT_ACTIVE: "Аукцион по этому лоту сейчас не активен.",
  AUCTION_ENDED: "Время аукциона истекло. Ставка не принята.",
  BID_TOO_LOW: "Ваша ставка должна быть выше текущей цены.",
};

export async function placeBid(formData: FormData): Promise<PlaceBidResult> {
  const lotId = String(formData.get("lot_id") ?? "");
  const userName = String(formData.get("user_name") ?? "").trim();
  const phoneRaw = String(formData.get("user_phone") ?? "").trim();
  const amountRaw = String(formData.get("amount") ?? "").trim();

  if (!lotId) return { ok: false, error: "Лот не найден." };
  if (!userName) return { ok: false, error: ERROR_MESSAGES.NAME_REQUIRED };

  const phone = normalizePhone(phoneRaw);
  if (!phone) {
    return { ok: false, error: "Введите корректный номер телефона (KZ)." };
  }

  const amount = Number(amountRaw.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: ERROR_MESSAGES.INVALID_AMOUNT };
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase.rpc("place_bid", {
    p_lot_id: lotId,
    p_user_name: userName,
    p_user_phone: phone,
    p_amount: amount,
  });

  if (error) {
    const code = error.message?.trim() ?? "";
    return { ok: false, error: ERROR_MESSAGES[code] ?? "Не удалось сделать ставку. Попробуйте ещё раз." };
  }

  revalidatePath(`/auction/${lotId}`);
  revalidatePath("/auction");

  const currentPrice = Array.isArray(data) ? data[0]?.current_price : data?.current_price;
  return { ok: true, currentPrice };
}

export async function finalizeLotIfExpired(lotId: string) {
  const supabase = createServerSupabaseClient();
  await supabase.rpc("finalize_lot_if_expired", { p_lot_id: lotId });
}
