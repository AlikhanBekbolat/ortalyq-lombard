import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatTenge } from "@/lib/format";
import type { Lot } from "@/lib/types";
import { LotRowActions } from "@/components/admin/LotRowActions";

export const revalidate = 0;

const STATUS_LABELS: Record<Lot["status"], string> = {
  draft: "Черновик",
  pending: "На модерации",
  active: "Активен",
  finished: "Завершён",
};

export default async function AdminLotsPage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();
  const { data: lots } = await supabase
    .from("lots")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Lot[]>();

  return (
    <AdminShell login={session.login}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Лоты</h1>
        <Link href="/admin/lots/new" className="rounded-lg bg-[var(--blue-dark)] px-4 py-2 font-extrabold text-white hover:opacity-90">
          + Новый лот
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-slate-50 text-xs font-bold uppercase text-[var(--ink-soft)]">
            <tr>
              <th className="px-4 py-3">Название</th>
              <th className="px-4 py-3">Статус</th>
              <th className="px-4 py-3">Текущая цена</th>
              <th className="px-4 py-3">Окончание</th>
              <th className="px-4 py-3">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(lots ?? []).map((lot) => (
              <tr key={lot.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-bold">
                  <Link href={`/admin/lots/${lot.id}`} className="hover:underline">
                    {lot.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{STATUS_LABELS[lot.status]}</td>
                <td className="px-4 py-3">{formatTenge(lot.current_price)}</td>
                <td className="px-4 py-3">{new Date(lot.end_time).toLocaleString("ru-RU")}</td>
                <td className="px-4 py-3">
                  <LotRowActions lotId={lot.id} status={lot.status} />
                </td>
              </tr>
            ))}
            {(lots ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--ink-soft)]">
                  Лотов пока нет.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
