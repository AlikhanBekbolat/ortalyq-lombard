"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/format";
import type { Lot } from "@/lib/types";

export interface CabinetBidRow {
  lotId: string;
  lotTitle: string;
  lotStatus: Lot["status"];
  lotCurrentPrice: number;
  lotEndTime: string;
  amount: number;
  createdAt: string;
  isWinningBid: boolean;
}

export interface CabinetData {
  bids: CabinetBidRow[];
  wonLots: Lot[];
}

export interface CabinetResult {
  ok: boolean;
  error?: string;
  data?: CabinetData;
}

export async function getCabinetData(phoneRaw: string): Promise<CabinetResult> {
  const phone = normalizePhone(phoneRaw);
  if (!phone) {
    return { ok: false, error: "Введите корректный номер телефона (KZ)." };
  }

  const supabase = createServerSupabaseClient();

  const [{ data: bidRows, error: bidsError }, { data: wonLots, error: wonError }] =
    await Promise.all([
      supabase
        .from("bids")
        .select("amount, created_at, lot_id, lots(id, title, status, current_price, end_time)")
        .eq("user_phone", phone)
        .order("created_at", { ascending: false }),
      supabase
        .from("lots")
        .select("*")
        .eq("winner_phone", phone)
        .eq("status", "finished"),
    ]);

  if (bidsError || wonError) {
    return { ok: false, error: "Не удалось загрузить данные. Попробуйте ещё раз." };
  }

  const bids: CabinetBidRow[] = (bidRows ?? [])
    .filter((row) => row.lots)
    .map((row) => {
      const lot = row.lots as unknown as Lot;
      return {
        lotId: lot.id,
        lotTitle: lot.title,
        lotStatus: lot.status,
        lotCurrentPrice: lot.current_price,
        lotEndTime: lot.end_time,
        amount: row.amount,
        createdAt: row.created_at,
        isWinningBid: lot.status === "active" && row.amount === lot.current_price,
      };
    });

  return {
    ok: true,
    data: { bids, wonLots: wonLots ?? [] },
  };
}
