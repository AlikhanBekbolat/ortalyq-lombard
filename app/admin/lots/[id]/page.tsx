import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { LotForm } from "@/components/admin/LotForm";
import { updateLot } from "@/lib/actions/admin-lots";
import type { Branch, Lot } from "@/lib/types";

export const revalidate = 0;

export default async function EditLotPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();

  const [{ data: lot }, { data: branches }] = await Promise.all([
    supabase.from("lots").select("*").eq("id", id).maybeSingle<Lot>(),
    supabase.from("branches").select("*").order("name").returns<Branch[]>(),
  ]);

  if (!lot) {
    notFound();
  }

  const boundUpdate = updateLot.bind(null, id);

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Редактировать лот</h1>
      <LotForm action={boundUpdate} branches={branches ?? []} initialLot={lot} submitLabel="Сохранить изменения" />
    </AdminShell>
  );
}
