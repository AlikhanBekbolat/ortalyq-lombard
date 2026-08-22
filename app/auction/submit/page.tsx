"use client";

import { useRef, useState, useTransition } from "react";
import { submitLotRequest } from "@/lib/actions/lot-requests";
import { uploadImages } from "@/lib/uploadImages";

export default function SubmitLotPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
    setImageUrls([]);
    setMessage(null);

    if (files.length === 0) return;

    setIsUploading(true);
    const result = await uploadImages(files, "requests");
    setIsUploading(false);
    setImageUrls(result.urls);
    if (result.error) {
      setMessage({ type: "error", text: result.error });
    }
  }

  function handleSubmit(formData: FormData) {
    setMessage(null);
    imageUrls.forEach((url) => formData.append("image_urls", url));
    startTransition(async () => {
      const result = await submitLotRequest(formData);
      if (result.ok) {
        setMessage({ type: "ok", text: "Спасибо! Заявка отправлена на модерацию." });
        formRef.current?.reset();
        setPreviews([]);
        setImageUrls([]);
      } else {
        setMessage({ type: "error", text: result.error ?? "Не удалось отправить заявку." });
      }
    });
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--blue-dark)]">
          Продать через аукцион
        </p>
        <h1 className="text-3xl font-black text-[var(--blue-dark)]">Предложить лот</h1>
        <p className="mt-2 text-[var(--ink-soft)]">
          Заполните форму — мы свяжемся с вами в WhatsApp после проверки заявки.
        </p>
      </div>

      <p className="rounded-lg border border-dashed border-[var(--line)] bg-slate-50 p-2 text-xs text-[var(--ink-soft)]">
        debug: url={process.env.NEXT_PUBLIC_SUPABASE_URL ?? "(пусто)"} | anon_len=
        {(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").length}
      </p>

      <form ref={formRef} action={handleSubmit} className="flex flex-col gap-4 rounded-xl border border-[var(--line)] bg-white p-5">
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Ваше имя
          <input name="client_name" required className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Номер WhatsApp
          <input name="client_phone" required inputMode="tel" placeholder="+7 7XX XXX XX XX" className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Название лота
          <input name="title" required placeholder="Например: iPhone 14 Pro 256GB" className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Описание
          <textarea name="description" rows={4} placeholder="Состояние, комплектация, особенности" className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Фото (до 6 шт.)
          <input
            type="file"
            name="images"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 font-normal"
          />
        </label>

        {previews.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {previews.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="" className="h-20 w-20 rounded-lg border border-[var(--line)] object-cover" />
            ))}
          </div>
        )}
        {isUploading && <p className="text-sm font-bold text-[var(--ink-soft)]">Загрузка фото...</p>}

        <button
          type="submit"
          disabled={isPending || isUploading}
          className="rounded-lg bg-[var(--blue-dark)] px-4 py-3 font-extrabold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Отправка..." : isUploading ? "Загрузка фото..." : "Отправить заявку"}
        </button>

        {message && (
          <p className={`font-bold ${message.type === "ok" ? "text-[var(--green)]" : "text-red-700"}`}>
            {message.text}
          </p>
        )}
      </form>
    </div>
  );
}
