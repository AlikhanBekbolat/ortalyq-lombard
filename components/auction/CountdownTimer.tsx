"use client";

import { useEffect, useRef, useState } from "react";
import { formatCountdown, msUntil } from "@/lib/format";

export function CountdownTimer({
  endTime,
  onExpire,
  className,
}: {
  endTime: string;
  onExpire?: () => void;
  className?: string;
}) {
  const [remaining, setRemaining] = useState(() => msUntil(endTime));
  const expired = remaining <= 0;
  const hasFiredExpire = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(msUntil(endTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  useEffect(() => {
    if (remaining <= 0 && onExpire && !hasFiredExpire.current) {
      hasFiredExpire.current = true;
      onExpire();
    }
  }, [remaining, onExpire]);

  return (
    <span
      className={`font-mono font-extrabold tabular-nums ${expired ? "text-red-700" : "text-[var(--blue-dark)]"} ${className ?? ""}`}
    >
      {formatCountdown(remaining)}
    </span>
  );
}
