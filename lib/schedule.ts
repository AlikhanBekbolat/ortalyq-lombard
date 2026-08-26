import type { AuctionScheduleDate } from "@/lib/types";

export const MONTH_NAMES = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export interface ScheduleMonthGroup {
  monthLabel: string;
  days: number[];
}

/** Groups schedule rows by calendar month for display, e.g. "Август: 27, 28, 31".
 * `trade_date` is a plain Postgres `date` ("YYYY-MM-DD"), parsed as text so no
 * timezone shift can move a date to the wrong day. */
export function groupScheduleByMonth(dates: AuctionScheduleDate[]): ScheduleMonthGroup[] {
  const sorted = [...dates].sort((a, b) => a.trade_date.localeCompare(b.trade_date));
  const groups: ScheduleMonthGroup[] = [];
  let lastKey = "";

  for (const { trade_date } of sorted) {
    const [year, month, day] = trade_date.split("-").map(Number);
    const key = `${year}-${month}`;
    if (key !== lastKey) {
      groups.push({ monthLabel: MONTH_NAMES[month - 1], days: [] });
      lastKey = key;
    }
    groups[groups.length - 1].days.push(day);
  }

  return groups;
}
