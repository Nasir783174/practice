"use client";

import { useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { formatHours } from "@/lib/scheduler";
import { uid } from "@/lib/dataService";
import { Plus, Trash2 } from "lucide-react";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function addHoursToTime(hhmm, hours) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + Math.round(hours * 60);
  const eh = Math.floor(total / 60) % 24;
  const em = total % 60;
  return `${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`;
}

export default function CapacityPage() {
  const { capacityBlocks, updateCapacityBlocks } = useAppData();
  const [name, setName] = useState("");
  const [hours, setHours] = useState(1);
  const [startTime, setStartTime] = useState("");
  const [days, setDays] = useState([0, 1, 2, 3, 4, 5, 6]);

  const totalFixed = capacityBlocks.reduce((s, b) => s + Number(b.hours || 0), 0);
  const freePerDay = Math.max(0, 24 - totalFixed);

  const toggleDay = (d) => {
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));
  };

  const addBlock = (e) => {
    e.preventDefault();
    if (!name.trim() || !hours || days.length === 0) return;
    const block = { id: uid(), name: name.trim(), hours: Number(hours), days };
    if (startTime) {
      block.startTime = startTime;
      block.endTime = addHoursToTime(startTime, Number(hours));
    }
    updateCapacityBlocks([...capacityBlocks, block]);
    setName("");
    setHours(1);
    setStartTime("");
    setDays([0, 1, 2, 3, 4, 5, 6]);
  };

  const removeBlock = (id) => {
    updateCapacityBlocks(capacityBlocks.filter((b) => b.id !== id));
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <header className="mb-8">
        <h1 className="font-display text-[26px] font-semibold text-text mb-1.5">
          Capacity
        </h1>
        <p className="text-[13px] text-text-dim leading-relaxed">
          Tell it what already owns your day — office, sleep, gym — so scheduling
          reflects real hours, not wishful thinking.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">
            Fixed Commitments
          </p>
          <p className="font-mono-num text-[22px] font-semibold text-text">
            {formatHours(totalFixed * 60)}
          </p>
          <p className="text-[11px] text-text-faint mt-0.5">per applicable day</p>
        </div>
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">
            Available
          </p>
          <p className={`font-mono-num text-[22px] font-semibold ${freePerDay <= 0 ? "text-stop" : "text-go"}`}>
            {formatHours(freePerDay * 60)}
          </p>
          <p className="text-[11px] text-text-faint mt-0.5">before scheduling tasks</p>
        </div>
      </section>

      <div className="flex flex-col gap-2 mb-6">
        {capacityBlocks.map((b) => (
          <div
            key={b.id}
            className="flex items-center gap-3 border border-hairline rounded-md px-3.5 py-3 bg-panel"
          >
            <div className="flex-1">
              <p className="text-[13px] text-text">{b.name}</p>
              {b.startTime && (
                <p className="text-[11px] text-brass font-mono-num mt-0.5">
                  {b.startTime}–{b.endTime}
                </p>
              )}
              <div className="flex items-center gap-1.5 mt-1">
                {DAY_LABELS.map((lbl, i) => (
                  <span
                    key={i}
                    className={`text-[9px] w-5 h-5 rounded-full flex items-center justify-center font-mono-num ${
                      b.days.includes(i)
                        ? "bg-brass/20 text-brass"
                        : "text-text-faint"
                    }`}
                  >
                    {lbl[0]}
                  </span>
                ))}
              </div>
            </div>
            <span className="font-mono-num text-[13px] text-text-dim shrink-0">
              {formatHours(b.hours * 60)}
            </span>
            <button
              onClick={() => removeBlock(b.id)}
              className="text-text-faint hover:text-stop transition-colors shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {capacityBlocks.length === 0 && (
          <p className="text-[13px] text-text-faint">No fixed commitments added yet.</p>
        )}
      </div>

      <form onSubmit={addBlock} className="border border-hairline rounded-lg p-4 bg-panel">
        <h2 className="font-display text-[13px] font-semibold text-text mb-3">
          Add a fixed commitment
        </h2>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Office"
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text placeholder:text-text-faint outline-none focus:border-brass"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1">
              Hours / day
            </label>
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1">
              Starts at (optional)
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
            />
          </div>
        </div>
        <p className="text-[11px] text-text-faint mb-3 -mt-1.5">
          Give it a start time so it shows up as a booked block when you&apos;re
          scheduling tasks. Leave blank if the timing varies.
        </p>
        <div className="mb-4">
          <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1.5">
            Applies on
          </label>
          <div className="flex gap-1.5">
            {DAY_LABELS.map((lbl, i) => (
              <button
                type="button"
                key={i}
                onClick={() => toggleDay(i)}
                className={`w-7 h-7 rounded-full text-[10px] font-mono-num transition-colors ${
                  days.includes(i)
                    ? "bg-brass text-white"
                    : "bg-panel-raised text-text-faint border border-hairline"
                }`}
              >
                {lbl[0]}
              </button>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center gap-1.5 text-[12px] font-medium bg-brass text-white rounded-md px-3 py-2 hover:brightness-110 transition-all"
        >
          <Plus size={13} /> Add commitment
        </button>
      </form>
    </div>
  );
}
