import Link from "next/link";
import { logoutAdmin } from "@/lib/actions/admin-auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/lots", label: "Лоты" },
  { href: "/admin/requests", label: "Заявки" },
  { href: "/admin/bids", label: "Ставки" },
  { href: "/admin/schedule", label: "Расписание" },
];

export function AdminShell({ login, children }: { login: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 text-[var(--blue-dark)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-extrabold uppercase tracking-wide">ORTALYQ Админ</span>
            <nav className="flex flex-wrap gap-1 text-sm font-bold">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 hover:bg-[var(--orange-soft)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-[var(--ink-soft)]">{login}</span>
            <form action={logoutAdmin}>
              <button type="submit" className="rounded-lg border border-[var(--line)] px-3 py-2 font-bold hover:bg-slate-100">
                Выйти
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
