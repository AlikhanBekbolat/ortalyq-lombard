"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAdmin } from "@/lib/actions/admin-auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await loginAdmin(formData);
      if (result.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(result.error ?? "Не удалось войти.");
      }
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--blue-dark)] px-4">
      <form
        action={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-white p-6 shadow-xl"
      >
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--blue-dark)]">
            ORTALYQ Аукцион
          </p>
          <h1 className="text-2xl font-black text-[var(--blue-dark)]">Вход для администратора</h1>
        </div>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Логин
          <input name="login" required autoFocus className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--blue-dark)]">
          Пароль
          <input name="password" type="password" required className="rounded-lg border border-[var(--line)] px-3 py-2 font-normal outline-none focus:border-[var(--blue)]" />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--blue-dark)] px-4 py-3 font-extrabold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Вход..." : "Войти"}
        </button>
        {error && <p className="font-bold text-red-700">{error}</p>}
      </form>
    </div>
  );
}
