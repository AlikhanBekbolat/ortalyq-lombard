import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ScheduleManager } from "@/components/admin/ScheduleManager";
import type { AuctionScheduleDate } from "@/lib/types";

export const revalidate = 0;

export default async function AdminSchedulePage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();
  const { data: dates } = await supabase
    .from("auction_schedule")
    .select("*")
    .order("trade_date", { ascending: true })
    .returns<AuctionScheduleDate[]>();

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Расписание торгов</h1>
      <ScheduleManager dates={dates ?? []} />
    </AdminShell>
  );
}
