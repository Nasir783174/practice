"use client";

import { useEffect, useRef } from "react";

const HOUR_HEIGHT = 26; // px per hour
const TOTAL_HOURS = 24;

function formatHour12(h) {
  const ampm = h >= 12 ? "PM" : "AM";
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}${ampm}`;
}

// busyBlocks: [{ start, end, label }] in minutes-from-midnight
// selection: { start, end } in minutes-from-midnight, or null
export default function DayTimeline({ busyBlocks, selection, conflict }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    // Open the view around the working day (6am) instead of midnight.
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 6 * HOUR_HEIGHT;
    }
  }, []);

  const hours = Array.from({ length: TOTAL_HOURS }, (_, i) => i);
  const hasSelection = selection && selection.start != null && selection.end != null && selection.end > selection.start;

  return (
    <div>
      <label className="block text-caption uppercase tracking-wider text-text-faint mb-1.5">
        Day at a glance
      </label>
      <div className="border border-hairline rounded-md overflow-hidden">
        <div ref={scrollRef} className="overflow-y-auto" style={{ maxHeight: 296 }}>
          <div className="flex">
            {/* hour labels */}
            <div className="w-10 shrink-0 bg-panel-raised border-r border-hairline-soft">
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: HOUR_HEIGHT }}
                  className="text-caption text-text-faint font-mono-num text-right pr-1 pt-0.5"
                >
                  {formatHour12(h)}
                </div>
              ))}
            </div>

            {/* grid */}
            <div
              className="relative flex-1 bg-panel"
              style={{ height: hours.length * HOUR_HEIGHT }}
            >
              {hours.map((h, i) => (
                <div
                  key={h}
                  className="absolute left-0 right-0 border-t border-hairline-soft"
                  style={{ top: i * HOUR_HEIGHT }}
                />
              ))}

              {/* existing busy blocks: capacity + other tasks */}
              {busyBlocks.map((b, i) => (
                <div
                  key={i}
                  className="absolute left-0.5 right-0.5 rounded-sm bg-stop-dim/60 border border-stop/30 px-1 py-0.5 overflow-hidden"
                  style={{
                    top: (b.start / 60) * HOUR_HEIGHT,
                    height: Math.max(12, ((b.end - b.start) / 60) * HOUR_HEIGHT),
                  }}
                >
                  <span className="text-caption text-text-dim truncate block leading-tight">
                    {b.label}
                  </span>
                </div>
              ))}

              {/* the time currently picked in the form above */}
              {hasSelection && (
                <div
                  className={`absolute left-0.5 right-0.5 rounded-sm border pointer-events-none transition-colors ${
                    conflict ? "bg-stop/30 border-stop" : "bg-go-dim/70 border-go/60"
                  }`}
                  style={{
                    top: (selection.start / 60) * HOUR_HEIGHT,
                    height: Math.max(6, ((selection.end - selection.start) / 60) * HOUR_HEIGHT),
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-1.5">
        <Legend swatch="bg-stop-dim/60 border-stop/30" label="Busy" />
        <Legend swatch="bg-go-dim/70 border-go/60" label="This task" />
      </div>
    </div>
  );
}

function Legend({ swatch, label }) {
  return (
    <span className="flex items-center gap-1 text-caption text-text-faint">
      <span className={`w-2.5 h-2.5 rounded-sm border inline-block ${swatch}`} />
      {label}
    </span>
  );
}
