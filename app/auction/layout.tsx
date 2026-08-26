/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export default function AuctionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fffaf0] text-[var(--blue-dark)]">
      <header className="border-b border-[var(--line)] bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide">
            <img src="/ortalyq-logo.png" alt="ORTALYQ" width={36} height={36} className="rounded-full border border-[var(--line)] object-cover" />
            <span className="flex flex-col leading-tight">
              <span>ORTALYQ Аукцион</span>
              <span className="text-[10px] font-bold normal-case tracking-normal text-[var(--ink-soft)]">
                Торги проводятся каждый понедельник
              </span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <Link href="/auction" className="rounded-lg border border-[var(--line)] px-3 py-2 hover:bg-[var(--orange-soft)]">
              Каталог
            </Link>
            <Link href="/auction/cabinet" className="rounded-lg border border-[var(--line)] px-3 py-2 hover:bg-[var(--orange-soft)]">
              Личный кабинет
            </Link>
            <Link
              href="/auction/submit"
              className="rounded-lg bg-[var(--blue-dark)] px-3 py-2 text-white hover:opacity-90"
            >
              Предложить лот
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
