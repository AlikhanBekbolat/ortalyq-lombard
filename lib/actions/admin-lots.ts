"use server";

import { revalidatePath } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/guard";
import type { LotStatus } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export async function createLot(formData: FormData): Promise<ActionResult> {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const startingPrice = Number(formData.get("starting_price"));
  const endTime = String(formData.get("end_time") ?? "");
  const branchId = String(formData.get("branch_id") ?? "") || null;
  const status = (String(formData.get("status") ?? "draft") as LotStatus);
  const images = formData.getAll("image_urls").map(String).filter(Boolean);

  if (!title) return { ok: false, error: "Укажите название лота." };
  if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
    return { ok: false, error: "Укажите корректную стартовую цену." };
  }
  if (!endTime || Number.isNaN(Date.parse(endTime))) {
    return { ok: false, error: "Укажите дату и время окончания аукциона." };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from("lots").insert({
    title,
    description,
    images,
    starting_price: startingPrice,
    current_price: startingPrice,
    end_time: new Date(endTime).toISOString(),
    branch_id: branchId,
    status,
    submitted_by: "admin",
  });

  if (error) return { ok: false, error: "Не удалось создать лот." };

  revalidatePath("/admin/lots");
  revalidatePath("/auction");
  return { ok: true };
}

export async function updateLot(lotId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const startingPrice = Number(formData.get("starting_price"));
  const endTime = String(formData.get("end_time") ?? "");
  const branchId = String(formData.get("branch_id") ?? "") || null;
  const status = (String(formData.get("status") ?? "draft") as LotStatus);
  const images = formData.getAll("image_urls").map(String).filter(Boolean);

  if (!title) return { ok: false, error: "Укажите название лота." };
  if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
    return { ok: false, error: "Укажите корректную стартовую цену." };
  }
  if (!endTime || Number.isNaN(Date.parse(endTime))) {
    return { ok: false, error: "Укажите дату и время окончания аукциона." };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase
    .from("lots")
    .update({
      title,
      description,
      images,
      starting_price: startingPrice,
      end_time: new Date(endTime).toISOString(),
      branch_id: branchId,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", lotId);

  if (error) return { ok: false, error: "Не удалось сохранить изменения." };

  revalidatePath("/admin/lots");
  revalidatePath(`/admin/lots/${lotId}`);
  revalidatePath(`/auction/${lotId}`);
  revalidatePath("/auction");
  return { ok: true };
}

export async function setLotStatus(lotId: string, status: LotStatus) {
  await requireAdmin();
  const supabase = createAdminSupabaseClient();
  await supabase
    .from("lots")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", lotId);

  revalidatePath("/admin/lots");
  revalidatePath(`/auction/${lotId}`);
  revalidatePath("/auction");
}

export async function deleteLot(lotId: string) {
  await requireAdmin();
  const supabase = createAdminSupabaseClient();
  await supabase.from("lots").delete().eq("id", lotId);

  revalidatePath("/admin/lots");
  revalidatePath("/auction");
}
