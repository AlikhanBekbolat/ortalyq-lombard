/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Branch, Lot, LotStatus } from "@/lib/types";
import type { ActionResult } from "@/lib/actions/admin-lots";
import { uploadImages } from "@/lib/uploadImages";

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function LotForm({
  action,
  branches,
  initialLot,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  branches: Branch[];
  initialLot?: Lot;
  submitLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>(initialLot?.images ?? []);

  async function handleSubmit(formData: FormData) {
    setError(null);

    const newFiles = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    let newUrls: string[] = [];
    if (newFiles.length > 0) {
      setIsUploading(true);
      const result = await uploadImages(newFiles, "lots");
      setIsUploading(false);
      if (result.error) {
        setError(result.error);
        return;
      }
      newUrls = result.urls;
    }

    formData.delete("images");
    [...existingImages, ...newUrls].forEach((url) => formData.append("image_urls", url));

    startTransition(async () => {
      const result = await action(formData);
      if (result && !result.ok) {
        setError(result.error ?? "Не удалось сохранить лот.");
      } else {
        router.push("/admin/lots");
        router.refresh();
      }
    });
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4 rounded-xl border border-[var(--line)] bg-white p-5">
      <label className="flex flex-col gap-1 text-sm font-bold">
        Название
        <input name="title" required defaultValue={initialLot?.title} className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        Описание
        <textarea name="description" rows={4} defaultValue={initialLot?.description} className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold">
          Стартовая цена (₸)
          <input
            name="starting_price"
            type="number"
            min={1}
            step="1"
            required
            defaultValue={initialLot?.starting_price}
            className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          Окончание аукциона
          <input
            name="end_time"
            type="datetime-local"
            required
            defaultValue={initialLot ? toLocalDateTimeInput(initialLot.end_time) : undefined}
            className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold">
          Филиал
          <select name="branch_id" defaultValue={initialLot?.branch_id ?? ""} className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 font-normal outline-none focus:border-[var(--blue)]">
            <option value="">Без филиала</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          Статус
          {(() => {
            const options: { value: LotStatus; label: string }[] = [
              { value: "draft", label: "Черновик" },
              { value: "active", label: "Активен" },
              { value: "finished", label: "Снят/завершён" },
            ];
            return (
              <select name="status" defaultValue={initialLot?.status ?? "draft"} className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 font-normal outline-none focus:border-[var(--blue)]">
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            );
          })()}
        </label>
      </div>

      {existingImages.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold">Текущие фото</p>
          <div className="flex flex-wrap gap-2">
            {existingImages.map((url) => (
              <div key={url} className="relative">
                <img src={url} alt="" className="h-20 w-20 rounded-lg border border-[var(--line)] object-cover" />
                <button
                  type="button"
                  onClick={() => setExistingImages((prev) => prev.filter((u) => u !== url))}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white"
                  aria-label="Удалить фото"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <label className="flex flex-col gap-1 text-sm font-bold">
        Добавить фото
        <input type="file" name="images" accept="image/*" multiple className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 font-normal" />
      </label>

      <button
        type="submit"
        disabled={isPending || isUploading}
        className="rounded-lg bg-[var(--blue-dark)] px-4 py-3 font-extrabold text-white hover:opacity-90 disabled:opacity-60"
      >
        {isUploading ? "Загрузка фото..." : isPending ? "Сохранение..." : submitLabel}
      </button>
      {error && <p className="font-bold text-red-700">{error}</p>}
    </form>
  );
}
