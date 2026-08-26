/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatTenge } from "@/lib/format";
import type { Lot } from "@/lib/types";
import { CountdownTimer } from "@/components/auction/CountdownTimer";

export function LotCard({ lot }: { lot: Lot }) {
  const cover = lot.images[0];
  const finished = lot.status === "finished";

  return (
    <Link
      href={`/auction/${lot.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--orange-soft)]">
        {cover ? (
          <img
            src={cover}
            alt={lot.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[var(--ink-soft)]">
            Нет фото
          </div>
        )}
        <span
          className={`absolute left-2 top-2 rounded-md px-2 py-1 text-xs font-extrabold uppercase tracking-wide ${
            finished ? "bg-slate-800 text-white" : "bg-[var(--orange)] text-[var(--blue-dark)]"
          }`}
        >
          {finished ? "Завершён" : "Идут торги"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-lg font-extrabold leading-tight text-[var(--blue-dark)]">
          {lot.title}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">
              {finished ? "Финальная цена" : "Текущая ставка"}
            </p>
            <p className="text-xl font-black text-[var(--blue)]">{formatTenge(lot.current_price)}</p>
            <p className="text-xs text-[var(--ink-soft)]">Старт: {formatTenge(lot.starting_price)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase text-[var(--ink-soft)]">
              {finished ? "Окончен" : "Осталось"}
            </p>
            <CountdownTimer endTime={lot.end_time} className="text-base" />
          </div>
        </div>
      </div>
    </Link>
  );
}
