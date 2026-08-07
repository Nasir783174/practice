"use client";

import { useRef, useState, useCallback } from "react";
import { toHHMM, formatHours } from "@/lib/scheduler";

const DAY_START = 6 * 60; // 06:00
const DAY_END = 24 * 60; // 24:00
const HOUR_HEIGHT = 44; // px
const SNAP = 15; // minutes

function minutesFromOffset(offsetY) {
  const raw = DAY_START + (offsetY / HOUR_HEIGHT) * 60;
  const snapped = Math.round(raw / SNAP) * SNAP;
  return Math.min(DAY_END, Math.max(DAY_START, snapped));
}

function overlaps(s, e, busyBlocks) {
  return busyBlocks.find((b) => s < b.end && b.start < e);
}

// busyBlocks: [{start,end,label}] in minutes, already excludes the task being edited
export default function TimeSlotPicker({ busyBlocks, value, onChange }) {
  const gridRef = useRef(null);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);

  const getOffsetY = (e) => {
    const rect = gridRef.current.getBoundingClientRect();
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return clientY - rect.top;
  };

  const onPointerDown = useCallback((e) => {
    e.preventDefault();
    const y = getOffsetY(e);
    const m = minutesFromOffset(y);
    setDragStart(m);
    setDragEnd(m + SNAP);
    setDragging(true);
    setError(null);
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!dragging) return;
      const y = getOffsetY(e);
      const m = minutesFromOffset(y);
      setDragEnd(m);
    },
    [dragging]
  );

  const finish = useCallback(() => {
    if (!dragging || dragStart === null || dragEnd === null) {
      setDragging(false);
      return;
    }
    const lo = Math.min(dragStart, dragEnd);
    const hi = Math.max(dragStart, dragEnd);
    const duration = hi - lo;
    setDragging(false);

    if (duration < SNAP) {
      setDragStart(null);
      setDragEnd(null);
      return;
    }
    const clash = overlaps(lo, hi, busyBlocks);
    if (clash) {
      setError(`That overlaps "${clash.label}" (${toHHMM(clash.start)}–${toHHMM(clash.end)}). Pick an open slot.`);
      setDragStart(null);
      setDragEnd(null);
      return;
    }
    setError(null);
    onChange({ startTime: toHHMM(lo), endTime: toHHMM(hi) });
    setDragStart(null);
    setDragEnd(null);
  }, [dragging, dragStart, dragEnd, busyBlocks, onChange]);

  const clearSelection = () => {
    onChange({ startTime: null, endTime: null });
    setError(null);
  };

  const hours = Array.from({ length: (DAY_END - DAY_START) / 60 }, (_, i) => DAY_START / 60 + i);

  const previewLo = dragStart !== null && dragEnd !== null ? Math.min(dragStart, dragEnd) : null;
  const previewHi = dragStart !== null && dragEnd !== null ? Math.max(dragStart, dragEnd) : null;

  const selectedDuration =
    value?.startTime && value?.endTime
      ? toMinutesLocal(value.endTime) - toMinutesLocal(value.startTime)
      : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-[11px] uppercase tracking-wider text-text-faint">
          Drag to pick a time
        </label>
        {value?.startTime && (
          <button
            type="button"
            onClick={clearSelection}
            className="text-[11px] text-text-faint hover:text-stop transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {value?.startTime && value?.endTime ? (
        <p className="text-[13px] text-go font-mono-num mb-2">
          {value.startTime} – {value.endTime}{" "}
          <span className="text-text-faint">({formatHours(selectedDuration)})</span>
        </p>
      ) : (
        <p className="text-[12px] text-text-faint mb-2">
          Click-and-drag on an open slot below. Duration is calculated automatically.
        </p>
      )}

      <div className="border border-hairline rounded-md overflow-hidden select-none">
        <div
          className="overflow-y-auto"
          style={{ maxHeight: 320 }}
        >
          <div className="flex">
            {/* hour labels */}
            <div className="w-11 shrink-0 bg-panel-raised border-r border-hairline-soft">
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: HOUR_HEIGHT }}
                  className="text-[10px] text-text-faint font-mono-num text-right pr-1.5 pt-0.5"
                >
                  {String(h % 24).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {/* grid */}
            <div
              ref={gridRef}
              className="relative flex-1 bg-panel cursor-crosshair touch-none"
              style={{ height: hours.length * HOUR_HEIGHT }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finish}
              onPointerLeave={() => dragging && finish()}
            >
              {/* hour lines */}
              {hours.map((h, i) => (
                <div
                  key={h}
                  className="absolute left-0 right-0 border-t border-hairline-soft"
                  style={{ top: i * HOUR_HEIGHT }}
                />
              ))}

              {/* busy blocks */}
              {busyBlocks.map((b, i) => (
                <div
                  key={i}
                  className="absolute left-0.5 right-0.5 rounded-sm bg-stop-dim/60 border border-stop/30 px-1.5 py-0.5 overflow-hidden pointer-events-none"
                  style={{
                    top: ((b.start - DAY_START) / 60) * HOUR_HEIGHT,
                    height: Math.max(14, ((b.end - b.start) / 60) * HOUR_HEIGHT),
                  }}
                >
                  <span className="text-[10px] text-text-dim truncate block leading-tight">
                    {b.label}
                  </span>
                </div>
              ))}

              {/* saved selection */}
              {value?.startTime && value?.endTime && !dragging && (
                <div
                  className="absolute left-0.5 right-0.5 rounded-sm bg-go-dim/70 border border-go/50 pointer-events-none"
                  style={{
                    top: ((toMinutesLocal(value.startTime) - DAY_START) / 60) * HOUR_HEIGHT,
                    height:
                      ((toMinutesLocal(value.endTime) - toMinutesLocal(value.startTime)) / 60) *
                      HOUR_HEIGHT,
                  }}
                />
              )}

              {/* live drag preview */}
              {dragging && previewLo !== null && (
                <div
                  className="absolute left-0.5 right-0.5 rounded-sm bg-brass/30 border border-brass pointer-events-none"
                  style={{
                    top: ((previewLo - DAY_START) / 60) * HOUR_HEIGHT,
                    height: Math.max(4, ((previewHi - previewLo) / 60) * HOUR_HEIGHT),
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-stop mt-1.5">{error}</p>
      )}
    </div>
  );
}

function toMinutesLocal(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
