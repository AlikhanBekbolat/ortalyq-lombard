import { formatPhone, formatTenge } from "@/lib/format";
import type { Bid } from "@/lib/types";

export function BidHistory({ bids }: { bids: Bid[] }) {
  if (bids.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--line)] p-4 text-center text-sm text-[var(--ink-soft)]">
        Ставок пока нет. Будьте первым!
      </p>
    );
  }

  return (
    <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
      {bids.map((bid, i) => (
        <li
          key={bid.id}
          className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${
            i === 0 ? "border-[var(--blue)] bg-[var(--orange-soft)]" : "border-[var(--line)] bg-white"
          }`}
        >
          <div>
            <p className="font-extrabold text-[var(--blue-dark)]">{bid.user_name}</p>
            <p className="text-xs text-[var(--ink-soft)]">{formatPhone(bid.user_phone)}</p>
          </div>
          <div className="text-right">
            <p className="font-black text-[var(--blue)]">{formatTenge(bid.amount)}</p>
            <p className="text-xs text-[var(--ink-soft)]">
              {new Date(bid.created_at).toLocaleString("ru-RU")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
