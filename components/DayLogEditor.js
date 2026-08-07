"use client";

import { useState } from "react";
import { useAppData } from "@/lib/AppDataContext";

// Render with key={dateStr} from the parent so switching days remounts
// this with fresh local state instead of needing a sync effect.
export default function DayLogEditor({ dateStr, compact = false }) {
  const { dayLogs, logDay } = useAppData();
  const existing = dayLogs[dateStr] || {};
  const [score, setScore] = useState(existing.score || null);
  const [note, setNote] = useState(existing.note || "");

  const setScoreAndSave = (s) => {
    const next = s === score ? null : s; // tap the same score again to clear it
    setScore(next);
    logDay(dateStr, { score: next, note });
  };

  const saveNote = () => {
    logDay(dateStr, { score, note });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setScoreAndSave(s)}
            className={`w-6 h-6 rounded-full text-[10px] font-mono-num border transition-colors ${
              score >= s
                ? "bg-brass text-white border-brass"
                : "bg-panel-raised text-text-faint border-hairline hover:border-brass/50"
            }`}
          >
            {s}
          </button>
        ))}
        {score && <span className="text-[11px] text-text-faint ml-1">{score}/5</span>}
      </div>
      {!compact && (
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={saveNote}
          placeholder="How did the day go? (optional)"
          rows={2}
          className="w-full bg-panel-raised border border-hairline rounded-md px-2.5 py-1.5 text-[12px] text-text placeholder:text-text-faint outline-none focus:border-brass resize-none"
        />
      )}
    </div>
  );
}
