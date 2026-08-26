import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequestCard } from "@/components/admin/RequestCard";
import type { Branch, LotRequest } from "@/lib/types";

export const revalidate = 0;

export default async function AdminRequestsPage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();

  const [{ data: requests }, { data: branches }] = await Promise.all([
    supabase
      .from("lot_requests")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .returns<LotRequest[]>(),
    supabase.from("branches").select("*").order("name").returns<Branch[]>(),
  ]);

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Заявки на модерации</h1>
      <div className="flex flex-col gap-4">
        {(requests ?? []).map((request) => (
          <RequestCard key={request.id} request={request} branches={branches ?? []} />
        ))}
        {(requests ?? []).length === 0 && (
          <p className="rounded-xl border border-dashed border-[var(--line)] bg-white p-8 text-center text-[var(--ink-soft)]">
            Новых заявок нет.
          </p>
        )}
      </div>
    </AdminShell>
  );
}
