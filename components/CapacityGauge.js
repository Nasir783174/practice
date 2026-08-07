"use client";

import { formatHours } from "@/lib/scheduler";

export default function CapacityGauge({ capacity, compact = false, overCapacity = false }) {
  const { totalMinutes, usedMinutes, freeMinutes } = capacity;
  const usedPct = Math.min(100, (usedMinutes / totalMinutes) * 100);

  let state = "go";
  if (overCapacity || freeMinutes <= 0) state = "stop";
  else if (freeMinutes < 120) state = "warn";

  const stateColor =
    state === "stop" ? "var(--signal-stop)" : state === "warn" ? "var(--signal-warn)" : "var(--signal-go)";

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[10px] uppercase tracking-wider text-text-faint font-medium">
          Today&apos;s Capacity
        </span>
        <span
          className="font-mono-num text-[12px] font-medium"
          style={{ color: stateColor }}
        >
          {formatHours(freeMinutes)} free
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-hairline-soft overflow-hidden relative">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${usedPct}%`, background: stateColor }}
        />
        {/* tick marks every 4 hours, instrument-panel feel */}
        <div className="absolute inset-0 flex justify-between px-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-px h-full bg-ink/40" />
          ))}
        </div>
      </div>
      {!compact && (
        <div className="flex justify-between mt-1.5 text-[10px] text-text-faint font-mono-num">
          <span>0h</span>
          <span>{formatHours(usedMinutes)} used</span>
          <span>24h</span>
        </div>
      )}
    </div>
  );
}
