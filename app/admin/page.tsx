import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatTenge } from "@/lib/format";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();

  const [activeLots, pendingRequests, totalBids, sumResult] = await Promise.all([
    supabase.from("lots").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("lot_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("bids").select("id", { count: "exact", head: true }),
    supabase.from("lots").select("current_price").eq("status", "finished"),
  ]);

  const totalFinishedVolume = (sumResult.data ?? []).reduce(
    (sum, row) => sum + Number(row.current_price),
    0
  );

  const stats = [
    { label: "Активные лоты", value: activeLots.count ?? 0, href: "/admin/lots" },
    { label: "Заявки на модерации", value: pendingRequests.count ?? 0, href: "/admin/requests" },
    { label: "Всего ставок", value: totalBids.count ?? 0, href: "/admin/bids" },
    { label: "Оборот завершённых лотов", value: formatTenge(totalFinishedVolume), href: "/admin/lots" },
  ];

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Обзор</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-xl border border-[var(--line)] bg-white p-5 hover:shadow-md"
          >
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">{stat.label}</p>
            <p className="mt-2 text-2xl font-black text-[var(--blue)]">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/lots/new" className="rounded-lg bg-[var(--blue-dark)] px-4 py-3 font-extrabold text-white hover:opacity-90">
          + Новый лот
        </Link>
        <Link href="/admin/requests" className="rounded-lg border border-[var(--line)] bg-white px-4 py-3 font-extrabold hover:bg-slate-50">
          Проверить заявки
        </Link>
      </div>
    </AdminShell>
  );
}
