"use client";

import Link from "next/link";
import { Gauge } from "lucide-react";
import { formatHours } from "@/lib/scheduler";

export default function CapacityGauge({ capacity, compact = false, overCapacity = false }) {
  const { configured, totalMinutes, usedMinutes, freeMinutes } = capacity;

  // Nothing computed until the user sets their own daily working hours —
  // no silent fallback to a 24h day.
  if (!configured) {
    return (
      <Link
        href="/capacity"
        className="flex items-center gap-2 text-caption text-text-faint hover:text-brass border border-dashed border-hairline hover:border-brass/40 rounded-md px-3 py-2 transition-colors"
      >
        <Gauge size={13} className="shrink-0" />
        Set your daily working hours to see capacity
      </Link>
    );
  }

  const usedPct = Math.min(100, (usedMinutes / totalMinutes) * 100);

  let state = "go";
  if (overCapacity || freeMinutes <= 0) state = "stop";
  else if (freeMinutes < 120) state = "warn";

  const stateColor =
    state === "stop" ? "var(--signal-stop)" : state === "warn" ? "var(--signal-warn)" : "var(--signal-go)";

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-caption uppercase tracking-wider text-text-faint">
          Today&apos;s Capacity
        </span>
        <span
          className="font-mono-num text-caption"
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
        <div className="flex justify-between mt-1.5 text-caption text-text-faint font-mono-num">
          <span>0h</span>
          <span>{formatHours(usedMinutes)} used</span>
          <span>{formatHours(totalMinutes)}</span>
        </div>
      )}
    </div>
  );
}
