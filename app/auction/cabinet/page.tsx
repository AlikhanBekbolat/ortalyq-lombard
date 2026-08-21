"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { getCabinetData, type CabinetData } from "@/lib/actions/cabinet";
import { formatTenge } from "@/lib/format";

export default function CabinetPage() {
  const [phone, setPhone] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CabinetData | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await getCabinetData(phone);
      if (!result.ok) {
        setError(result.error ?? "Не удалось загрузить данные.");
        setData(null);
        return;
      }
      setData(result.data ?? null);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--blue-dark)]">
          Личный кабинет
        </p>
        <h1 className="text-3xl font-black text-[var(--blue-dark)]">Мои ставки и выигрыши</h1>
        <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
          Введите номер телефона, который вы указывали при ставке, чтобы увидеть историю.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Номер телефона
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            inputMode="tel"
            placeholder="+7 7XX XXX XX XX"
            className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--blue-dark)] px-5 py-3 font-extrabold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Загрузка..." : "Найти"}
        </button>
      </form>

      {error && <p className="font-bold text-red-700">{error}</p>}

      {data && (
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="mb-3 text-xl font-extrabold text-[var(--blue-dark)]">Выигранные лоты</h2>
            {data.wonLots.length === 0 ? (
              <p className="text-[var(--ink-soft)]">Пока нет выигранных лотов.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {data.wonLots.map((lot) => (
                  <Link
                    key={lot.id}
                    href={`/auction/${lot.id}`}
                    className="rounded-xl border border-[var(--green)] bg-green-50 p-4 hover:shadow-md"
                  >
                    <p className="font-extrabold text-[var(--blue-dark)]">{lot.title}</p>
                    <p className="text-sm text-[var(--ink-soft)]">Победа: {formatTenge(lot.current_price)}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-extrabold text-[var(--blue-dark)]">История ставок</h2>
            {data.bids.length === 0 ? (
              <p className="text-[var(--ink-soft)]">Ставок пока не было.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {data.bids.map((bid, i) => (
                  <li
                    key={`${bid.lotId}-${bid.createdAt}-${i}`}
                    className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-white p-3"
                  >
                    <Link href={`/auction/${bid.lotId}`} className="font-bold text-[var(--blue-dark)] hover:underline">
                      {bid.lotTitle}
                    </Link>
                    <div className="text-right">
                      <p className="font-extrabold text-[var(--blue)]">{formatTenge(bid.amount)}</p>
                      <p className="text-xs text-[var(--ink-soft)]">
                        {bid.isWinningBid ? "Лидирует" : bid.lotStatus === "finished" ? "Завершён" : "Перебита"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
