import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Bid, Lot } from "@/lib/types";
import { LotDetailClient } from "@/components/auction/LotDetailClient";

export const revalidate = 0;

function isPastEndTime(endTime: string): boolean {
  return new Date(endTime).getTime() <= Date.now();
}

export default async function LotDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createServerSupabaseClient();

  const { data: initialData } = await supabase.from("lots").select("*").eq("id", id).maybeSingle<Lot>();
  let lot = initialData;

  if (!lot) {
    notFound();
  }

  if (lot.status === "active" && isPastEndTime(lot.end_time)) {
    const { data: finalized } = await supabase.rpc("finalize_lot_if_expired", { p_lot_id: id });
    const updated = Array.isArray(finalized) ? finalized[0] : finalized;
    if (updated) lot = updated as Lot;
  }

  const { data: bids } = await supabase
    .from("bids")
    .select("*")
    .eq("lot_id", id)
    .order("amount", { ascending: false })
    .order("created_at", { ascending: true })
    .returns<Bid[]>();

  const lombardWhatsapp = process.env.NEXT_PUBLIC_LOMBARD_WHATSAPP || "+77716464641";

  return (
    <LotDetailClient initialLot={lot} initialBids={bids ?? []} lombardWhatsapp={lombardWhatsapp} />
  );
}
