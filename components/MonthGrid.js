"use client";

import { monthGridDates, dateToStr } from "@/lib/scheduler";

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// anchor: any Date within the month to display.
// renderBadge(dateStr, dateObj, inCurrentMonth): optional content for each cell
// (project dots for the Calendar page, completion status for Monthly Planning).
export default function MonthGrid({ anchor, selectedDay, onSelectDay, renderBadge }) {
  const days = monthGridDates(anchor);
  const currentMonth = anchor.getMonth();
  const todayStr = dateToStr(new Date());

  return (
    <div className="border border-hairline rounded-lg overflow-hidden">
      <div className="grid grid-cols-7 bg-panel-raised border-b border-hairline-soft">
        {DOW_LABELS.map((l) => (
          <div key={l} className="text-caption uppercase tracking-wider text-text-faint text-center py-2">
            {l}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d, i) => {
          const dStr = dateToStr(d);
          const inMonth = d.getMonth() === currentMonth;
          const isToday = dStr === todayStr;
          const isSelected = onSelectDay && dStr === selectedDay;
          const isLastCol = i % 7 === 6;
          const isLastRow = i >= 35;

          const Wrapper = onSelectDay ? "button" : "div";

          return (
            <Wrapper
              key={dStr}
              type={onSelectDay ? "button" : undefined}
              onClick={onSelectDay ? () => onSelectDay(dStr) : undefined}
              className={`h-[72px] px-2 py-1.5 text-left flex flex-col gap-1 transition-colors border-hairline-soft ${
                isLastCol ? "" : "border-r"
              } ${isLastRow ? "" : "border-b"} ${
                inMonth ? "bg-panel" : "bg-ink/30"
              } ${onSelectDay ? "hover:bg-panel-raised/60 cursor-pointer" : ""} ${
                isSelected ? "ring-1 ring-inset ring-brass" : ""
              }`}
            >
              <span
                className={`text-caption font-mono-num w-5 h-5 flex items-center justify-center rounded-full ${
                  isToday ? "bg-brass text-white" : inMonth ? "text-text-dim" : "text-text-faint"
                }`}
              >
                {d.getDate()}
              </span>
              <div className="flex-1 flex flex-col gap-0.5 overflow-hidden">
                {renderBadge?.(dStr, d, inMonth)}
              </div>
            </Wrapper>
          );
        })}
      </div>
    </div>
  );
}
