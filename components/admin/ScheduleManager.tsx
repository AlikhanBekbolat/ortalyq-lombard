"use client";

import { useRef, useState, useTransition } from "react";
import { addScheduleDate, deleteScheduleDate } from "@/lib/actions/schedule";
import { MONTH_NAMES } from "@/lib/schedule";
import type { AuctionScheduleDate } from "@/lib/types";

interface MonthGroup {
  label: string;
  items: { id: string; day: number }[];
}

function groupWithIds(dates: AuctionScheduleDate[]): MonthGroup[] {
  const sorted = [...dates].sort((a, b) => a.trade_date.localeCompare(b.trade_date));
  const groups: MonthGroup[] = [];

  for (const { id, trade_date } of sorted) {
    const [year, month, day] = trade_date.split("-").map(Number);
    const label = `${MONTH_NAMES[month - 1]} ${year}`;
    const last = groups[groups.length - 1];
    if (last?.label === label) {
      last.items.push({ id, day });
    } else {
      groups.push({ label, items: [{ id, day }] });
    }
  }

  return groups;
}

export function ScheduleManager({ dates }: { dates: AuctionScheduleDate[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addScheduleDate(formData);
      if (!result.ok) {
        setError(result.error ?? "Не удалось добавить дату.");
        return;
      }
      formRef.current?.reset();
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Удалить эту дату из расписания?")) return;
    startTransition(() => {
      deleteScheduleDate(id);
    });
  }

  const groups = groupWithIds(dates);

  return (
    <div className="flex flex-col gap-6">
      <form
        ref={formRef}
        action={handleSubmit}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-[var(--line)] bg-white p-4"
      >
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Новая дата торгов
          <input
            type="date"
            name="trade_date"
            required
            className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--blue-dark)] px-4 py-2 font-extrabold text-white hover:opacity-90 disabled:opacity-60"
        >
          Добавить
        </button>
        {error && <p className="w-full text-sm font-bold text-red-700">{error}</p>}
      </form>

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--line)] bg-white p-8 text-center text-[var(--ink-soft)]">
          Расписание пусто.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <div key={group.label} className="rounded-xl border border-[var(--line)] bg-white p-4">
              <p className="mb-2 font-extrabold text-[var(--blue-dark)]">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-slate-50 px-3 py-1.5 text-sm font-bold"
                  >
                    {item.day}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={isPending}
                      aria-label={`Удалить ${item.day} ${group.label}`}
                      className="text-red-600 hover:text-red-800 disabled:opacity-60"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
