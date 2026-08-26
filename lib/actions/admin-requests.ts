"use server";

import { revalidatePath } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/guard";

export interface ApproveRequestInput {
  requestId: string;
  startingPrice: number;
  endTime: string;
  branchId: string | null;
}

export async function approveLotRequest({
  requestId,
  startingPrice,
  endTime,
  branchId,
}: ApproveRequestInput) {
  await requireAdmin();

  if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
    return { ok: false, error: "Укажите корректную стартовую цену." };
  }
  if (!endTime || Number.isNaN(Date.parse(endTime))) {
    return { ok: false, error: "Укажите дату и время окончания аукциона." };
  }

  const supabase = createAdminSupabaseClient();
  const { data: request, error: fetchError } = await supabase
    .from("lot_requests")
    .select("*")
    .eq("id", requestId)
    .single();

  if (fetchError || !request) {
    return { ok: false, error: "Заявка не найдена." };
  }

  const { error: insertError } = await supabase.from("lots").insert({
    title: request.title,
    description: request.description,
    images: request.images,
    starting_price: startingPrice,
    current_price: startingPrice,
    end_time: new Date(endTime).toISOString(),
    branch_id: branchId,
    status: "active",
    submitted_by: "client",
  });

  if (insertError) {
    return { ok: false, error: "Не удалось создать лот из заявки." };
  }

  await supabase
    .from("lot_requests")
    .update({ status: "approved" })
    .eq("id", requestId);

  revalidatePath("/admin/requests");
  revalidatePath("/admin/lots");
  revalidatePath("/auction");
  return { ok: true };
}

export async function rejectLotRequest(requestId: string) {
  await requireAdmin();
  const supabase = createAdminSupabaseClient();
  await supabase.from("lot_requests").update({ status: "rejected" }).eq("id", requestId);
  revalidatePath("/admin/requests");
}
