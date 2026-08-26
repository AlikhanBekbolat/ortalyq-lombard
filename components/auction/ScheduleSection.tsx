import { groupScheduleByMonth } from "@/lib/schedule";
import type { AuctionScheduleDate } from "@/lib/types";

export function ScheduleSection({ dates }: { dates: AuctionScheduleDate[] }) {
  if (dates.length === 0) return null;

  const groups = groupScheduleByMonth(dates);

  return (
    <div className="rounded-xl border border-[var(--line)] bg-white p-4">
      <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--blue-dark)]">
        Расписание торгов
      </p>
      <div className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1.5">
        {groups.map((group) => (
          <p key={group.monthLabel} className="text-sm">
            <span className="font-extrabold text-[var(--blue-dark)]">{group.monthLabel}:</span>{" "}
            <span className="text-[var(--ink-soft)]">{group.days.join(", ")}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
