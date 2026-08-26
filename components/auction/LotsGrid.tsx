"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Lot } from "@/lib/types";
import { LotCard } from "@/components/auction/LotCard";

export function LotsGrid({ initialLots }: { initialLots: Lot[] }) {
  const [lots, setLots] = useState<Lot[]>(initialLots);

  useEffect(() => {
    const channel = supabaseBrowser
      .channel("catalog-lots")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lots" },
        (payload) => {
          setLots((prev) => {
            if (payload.eventType === "DELETE") {
              return prev.filter((lot) => lot.id !== (payload.old as Lot).id);
            }

            const updated = payload.new as Lot;
            const visible = updated.status === "active" || updated.status === "finished";

            const exists = prev.some((lot) => lot.id === updated.id);

            if (!visible) {
              return prev.filter((lot) => lot.id !== updated.id);
            }

            if (exists) {
              return prev.map((lot) => (lot.id === updated.id ? { ...lot, ...updated } : lot));
            }

            return [...prev, updated];
          });
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, []);

  const sorted = [...lots].sort((a, b) => {
    if (a.status !== b.status) return a.status === "active" ? -1 : 1;
    return new Date(a.end_time).getTime() - new Date(b.end_time).getTime();
  });

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--line)] bg-white/60 p-10 text-center text-[var(--ink-soft)]">
        Сейчас нет активных лотов. Загляните позже!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sorted.map((lot) => (
        <LotCard key={lot.id} lot={lot} />
      ))}
    </div>
  );
}
