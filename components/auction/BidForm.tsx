"use client";

import { useState, useTransition } from "react";
import { placeBid } from "@/lib/actions/bids";
import { formatTenge } from "@/lib/format";

export function BidForm({
  lotId,
  currentPrice,
  disabled,
}: {
  lotId: string;
  currentPrice: number;
  disabled: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const minBid = currentPrice + 1;

  function handleSubmit(formData: FormData) {
    setMessage(null);
    startTransition(async () => {
      const result = await placeBid(formData);
      if (result.ok) {
        setMessage({ type: "ok", text: "Ставка принята!" });
      } else {
        setMessage({ type: "error", text: result.error ?? "Не удалось сделать ставку." });
      }
    });
  }

  if (disabled) {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-slate-100 p-4 text-center font-bold text-[var(--ink-soft)]">
        Торги по этому лоту завершены.
      </div>
    );
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-white p-4">
      <input type="hidden" name="lot_id" value={lotId} />
      <p className="text-sm font-bold text-[var(--ink-soft)]">
        Минимальная ставка: {formatTenge(minBid)}
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Имя
          <input
            name="user_name"
            required
            className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
            placeholder="Ваше имя"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Телефон
          <input
            name="user_phone"
            required
            inputMode="tel"
            className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
            placeholder="+7 7XX XXX XX XX"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
        Сумма ставки
        <input
          name="amount"
          required
          type="number"
          min={minBid}
          step="1"
          defaultValue={minBid}
          className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-[var(--blue-dark)] px-4 py-3 font-extrabold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "Отправка..." : "Сделать ставку"}
      </button>
      {message && (
        <p className={`text-sm font-bold ${message.type === "ok" ? "text-[var(--green)]" : "text-red-700"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
