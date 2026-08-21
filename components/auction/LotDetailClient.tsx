"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { finalizeLotIfExpired } from "@/lib/actions/bids";
import { formatTenge, whatsappHref } from "@/lib/format";
import type { Bid, Lot } from "@/lib/types";
import { LotGallery } from "@/components/auction/LotGallery";
import { CountdownTimer } from "@/components/auction/CountdownTimer";
import { BidForm } from "@/components/auction/BidForm";
import { BidHistory } from "@/components/auction/BidHistory";

export function LotDetailClient({
  initialLot,
  initialBids,
  lombardWhatsapp,
}: {
  initialLot: Lot;
  initialBids: Bid[];
  lombardWhatsapp: string;
}) {
  const [lot, setLot] = useState<Lot>(initialLot);
  const [bids, setBids] = useState<Bid[]>(initialBids);

  useEffect(() => {
    const channel = supabaseBrowser
      .channel(`lot-${lot.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "lots", filter: `id=eq.${lot.id}` },
        (payload) => {
          setLot((prev) => ({ ...prev, ...(payload.new as Lot) }));
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bids", filter: `lot_id=eq.${lot.id}` },
        (payload) => {
          const newBid = payload.new as Bid;
          setBids((prev) => {
            if (prev.some((b) => b.id === newBid.id)) return prev;
            return [newBid, ...prev].sort(
              (a, b) => b.amount - a.amount || (a.created_at < b.created_at ? -1 : 1)
            );
          });
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [lot.id]);

  const handleExpire = useCallback(() => {
    finalizeLotIfExpired(lot.id);
  }, [lot.id]);

  const finished = lot.status === "finished";
  const winnerMessage = finished && lot.winner_phone
    ? `Здравствуйте! Я выиграл(а) лот №${lot.id.slice(0, 8)} "${lot.title}" со ставкой ${formatTenge(
        lot.current_price
      )}. Мой номер: ${lot.winner_phone}`
    : "";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div>
        <LotGallery images={lot.images} title={lot.title} />
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <span
            className={`inline-block rounded-md px-2 py-1 text-xs font-extrabold uppercase tracking-wide ${
              finished ? "bg-slate-800 text-white" : "bg-[var(--orange)] text-[var(--blue-dark)]"
            }`}
          >
            {finished ? "Аукцион завершён" : "Идут торги"}
          </span>
          <h1 className="mt-2 text-2xl font-black text-[var(--blue-dark)] sm:text-3xl">{lot.title}</h1>
          {lot.description && (
            <p className="mt-3 whitespace-pre-line text-[var(--ink-soft)]">{lot.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--line)] bg-white p-4">
          <div>
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">Стартовая цена</p>
            <p className="text-lg font-black text-[var(--blue)]">{formatTenge(lot.starting_price)}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">
              {finished ? "Финальная цена" : "Текущая ставка"}
            </p>
            <p className="text-lg font-black text-[var(--blue)]">{formatTenge(lot.current_price)}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">
              {finished ? "Окончен" : "До окончания торгов"}
            </p>
            <CountdownTimer endTime={lot.end_time} onExpire={handleExpire} className="text-xl" />
          </div>
        </div>

        {finished && lot.winner_phone ? (
          <div className="rounded-xl border border-[var(--green)] bg-green-50 p-4">
            <p className="font-extrabold text-[var(--green)]">Победитель определён</p>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {lot.winner_name} — {formatTenge(lot.current_price)}
            </p>
            <a
              href={whatsappHref(lombardWhatsapp, winnerMessage)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block rounded-lg bg-[var(--green)] px-4 py-3 font-extrabold text-white hover:opacity-90"
            >
              Написать в WhatsApp
            </a>
          </div>
        ) : (
          <BidForm lotId={lot.id} currentPrice={lot.current_price} disabled={finished} />
        )}

        <div>
          <h2 className="mb-2 text-lg font-extrabold text-[var(--blue-dark)]">История ставок</h2>
          <BidHistory bids={bids} />
        </div>
      </div>
    </div>
  );
}
