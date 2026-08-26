import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { LotForm } from "@/components/admin/LotForm";
import { createLot } from "@/lib/actions/admin-lots";
import type { Branch } from "@/lib/types";

export const revalidate = 0;

export default async function NewLotPage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();
  const { data: branches } = await supabase.from("branches").select("*").order("name").returns<Branch[]>();

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Новый лот</h1>
      <LotForm action={createLot} branches={branches ?? []} submitLabel="Создать лот" />
    </AdminShell>
  );
}
