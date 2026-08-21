"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteLot, setLotStatus } from "@/lib/actions/admin-lots";
import type { LotStatus } from "@/lib/types";

export function LotRowActions({ lotId, status }: { lotId: string; status: LotStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleStatus(next: LotStatus) {
    startTransition(async () => {
      await setLotStatus(lotId, next);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("Удалить лот безвозвратно? Ставки по нему также будут удалены.")) return;
    startTransition(async () => {
      await deleteLot(lotId);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "active" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatus("active")}
          className="rounded-md border border-[var(--green)] px-2 py-1 text-xs font-bold text-[var(--green)] hover:bg-green-50 disabled:opacity-60"
        >
          Опубликовать
        </button>
      )}
      {status === "active" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatus("finished")}
          className="rounded-md border border-slate-500 px-2 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
        >
          Снять с торгов
        </button>
      )}
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="rounded-md border border-red-600 px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        Удалить
      </button>
    </div>
  );
}
