import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatPhone, formatTenge } from "@/lib/format";
import type { Bid, Lot } from "@/lib/types";

export const revalidate = 0;

export default async function AdminBidsPage() {
  const session = await requireAdmin();
  const supabase = createAdminSupabaseClient();

  const { data: bids } = await supabase
    .from("bids")
    .select("*, lots(title)")
    .order("created_at", { ascending: false })
    .limit(200)
    .returns<(Bid & { lots: Pick<Lot, "title"> | null })[]>();

  return (
    <AdminShell login={session.login}>
      <h1 className="mb-6 text-2xl font-black">Все ставки</h1>
      <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-slate-50 text-xs font-bold uppercase text-[var(--ink-soft)]">
            <tr>
              <th className="px-4 py-3">Лот</th>
              <th className="px-4 py-3">Имя</th>
              <th className="px-4 py-3">Телефон</th>
              <th className="px-4 py-3">Сумма</th>
              <th className="px-4 py-3">Дата</th>
            </tr>
          </thead>
          <tbody>
            {(bids ?? []).map((bid) => (
              <tr key={bid.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-bold">
                  <Link href={`/admin/lots/${bid.lot_id}`} className="hover:underline">
                    {bid.lots?.title ?? "—"}
                  </Link>
                </td>
                <td className="px-4 py-3">{bid.user_name}</td>
                <td className="px-4 py-3">{formatPhone(bid.user_phone)}</td>
                <td className="px-4 py-3 font-extrabold text-[var(--blue)]">{formatTenge(bid.amount)}</td>
                <td className="px-4 py-3">{new Date(bid.created_at).toLocaleString("ru-RU")}</td>
              </tr>
            ))}
            {(bids ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--ink-soft)]">
                  Ставок пока нет.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
