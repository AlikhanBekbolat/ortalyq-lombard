/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { approveLotRequest, rejectLotRequest } from "@/lib/actions/admin-requests";
import { formatPhone } from "@/lib/format";
import type { Branch, LotRequest } from "@/lib/types";

function defaultEndTime(): string {
  const d = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function RequestCard({ request, branches }: { request: LotRequest; branches: Branch[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [startingPrice, setStartingPrice] = useState("");
  const [endTime, setEndTime] = useState(defaultEndTime());
  const [branchId, setBranchId] = useState("");

  function handleApprove(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await approveLotRequest({
        requestId: request.id,
        startingPrice: Number(startingPrice),
        endTime,
        branchId: branchId || null,
      });
      if (!result.ok) {
        setError(result.error ?? "Не удалось одобрить заявку.");
        return;
      }
      router.refresh();
    });
  }

  function handleReject() {
    if (!confirm("Отклонить заявку?")) return;
    startTransition(async () => {
      await rejectLotRequest(request.id);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-white p-4 sm:flex-row">
      {request.images[0] && (
        <img src={request.images[0]} alt="" className="h-32 w-full shrink-0 rounded-lg object-cover sm:w-32" />
      )}
      <div className="flex-1">
        <p className="font-extrabold text-[var(--blue-dark)]">{request.title}</p>
        <p className="text-sm text-[var(--ink-soft)]">
          {request.client_name} · {formatPhone(request.client_phone)}
        </p>
        {request.description && <p className="mt-1 text-sm text-[var(--ink-soft)]">{request.description}</p>}

        <form onSubmit={handleApprove} className="mt-3 flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs font-bold">
            Стартовая цена
            <input
              type="number"
              min={1}
              required
              value={startingPrice}
              onChange={(e) => setStartingPrice(e.target.value)}
              className="w-32 rounded-lg border border-[var(--line)] px-2 py-1.5 font-normal outline-none focus:border-[var(--blue)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-bold">
            Окончание
            <input
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-lg border border-[var(--line)] px-2 py-1.5 font-normal outline-none focus:border-[var(--blue)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-bold">
            Филиал
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="rounded-lg border border-[var(--line)] bg-white px-2 py-1.5 font-normal outline-none focus:border-[var(--blue)]"
            >
              <option value="">Без филиала</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-[var(--green)] px-3 py-2 text-sm font-extrabold text-white hover:opacity-90 disabled:opacity-60"
          >
            Одобрить
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleReject}
            className="rounded-lg border border-red-600 px-3 py-2 text-sm font-extrabold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Отклонить
          </button>
        </form>
        {error && <p className="mt-2 text-sm font-bold text-red-700">{error}</p>}
      </div>
    </div>
  );
}
