"use server";

import { revalidatePath } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/guard";

export interface ScheduleActionResult {
  ok: boolean;
  error?: string;
}

export async function addScheduleDate(formData: FormData): Promise<ScheduleActionResult> {
  await requireAdmin();

  const tradeDate = String(formData.get("trade_date") ?? "");
  if (!tradeDate || Number.isNaN(Date.parse(tradeDate))) {
    return { ok: false, error: "Укажите корректную дату." };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from("auction_schedule").insert({ trade_date: tradeDate });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "Эта дата уже есть в расписании." };
    }
    return { ok: false, error: "Не удалось добавить дату." };
  }

  revalidatePath("/admin/schedule");
  revalidatePath("/auction");
  return { ok: true };
}

export async function deleteScheduleDate(id: string): Promise<ScheduleActionResult> {
  await requireAdmin();
  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from("auction_schedule").delete().eq("id", id);

  if (error) {
    return { ok: false, error: "Не удалось удалить дату." };
  }

  revalidatePath("/admin/schedule");
  revalidatePath("/auction");
  return { ok: true };
}
