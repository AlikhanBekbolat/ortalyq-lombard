import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Lot } from "@/lib/types";
import { LotsGrid } from "@/components/auction/LotsGrid";

export const revalidate = 0;

export default async function AuctionCatalogPage() {
  const supabase = createServerSupabaseClient();
  const { data: lots } = await supabase
    .from("lots")
    .select("*")
    .in("status", ["active", "finished"])
    .order("end_time", { ascending: true })
    .returns<Lot[]>();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--blue-dark)]">
          Онлайн-аукцион
        </p>
        <h1 className="text-3xl font-black text-[var(--blue-dark)] sm:text-4xl">Каталог лотов</h1>
        <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
          Ставки и таймер обновляются в реальном времени. Победителем становится тот, чья ставка
          останется наибольшей на момент истечения времени — без автопродления.
        </p>
      </div>
      <LotsGrid initialLots={lots ?? []} />
    </div>
  );
}
