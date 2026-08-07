"use client";

import { useMemo, useState } from "react";
import Modal from "./Modal";
import { useAppData } from "@/lib/AppDataContext";
import {
  dateToStr,
  suggestSlot,
  detectConflict,
  formatHours,
} from "@/lib/scheduler";
import { AlertTriangle, CheckCircle2, Wand2 } from "lucide-react";

export default function NewTaskModal({ projectId, projects, onClose, onCreated }) {
  const { tasks, capacityBlocks, addTask } = useAppData();
  const [title, setTitle] = useState("");
  const [selectedProject, setSelectedProject] = useState(projectId || (projects?.[0]?.id ?? ""));
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(0);
  const [day, setDay] = useState(dateToStr(new Date()));
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [manualMode, setManualMode] = useState(false);

  const durationMinutes = Number(hours) * 60 + Number(minutes);

  const dayObj = useMemo(() => new Date(day + "T00:00:00"), [day]);
  const tasksForDay = useMemo(
    () => tasks.filter((t) => t.day === day),
    [tasks, day]
  );

  const conflict = useMemo(() => {
    if (!startTime || !endTime) return { conflict: false };
    return detectConflict(startTime, endTime, tasksForDay);
  }, [startTime, endTime, tasksForDay]);

  const findSlot = () => {
    if (!durationMinutes) return;
    const result = suggestSlot(dayObj, capacityBlocks, tasksForDay, durationMinutes);
    setSuggestion(result);
    if (result.found) {
      setStartTime(result.start);
      setEndTime(result.end);
      setManualMode(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !selectedProject) return;
    addTask({
      projectId: selectedProject,
      title: title.trim(),
      estimatedMinutes: durationMinutes,
      day,
      startTime: startTime || null,
      endTime: endTime || null,
    });
    onCreated?.();
    onClose();
  };

  return (
    <Modal title="New Task" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {!projectId && (
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
              Project
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text outline-none focus:border-brass"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
            Task
          </label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Create CGPA Images"
            className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text placeholder:text-text-faint focus:border-brass outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
              Estimated Time
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
              />
              <span className="self-center text-[11px] text-text-faint">h</span>
              <input
                type="number"
                min="0"
                max="59"
                step="15"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
              />
              <span className="self-center text-[11px] text-text-faint">m</span>
            </div>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
              Day
            </label>
            <input
              type="date"
              value={day}
              onChange={(e) => {
                setDay(e.target.value);
                setSuggestion(null);
                setStartTime("");
                setEndTime("");
              }}
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={findSlot}
          disabled={!durationMinutes}
          className="flex items-center justify-center gap-2 border border-brass/40 text-brass text-[13px] font-medium rounded-md py-2 hover:bg-brass/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Wand2 size={14} /> Find best available slot
        </button>

        {suggestion && suggestion.found && (
          <div className="flex items-start gap-2 bg-go-dim/40 border border-go/30 rounded-md px-3 py-2.5 text-[12px] text-text">
            <CheckCircle2 size={15} className="text-go shrink-0 mt-0.5" />
            <span>
              Best available slot:{" "}
              <strong className="font-mono-num">
                {suggestion.start} – {suggestion.end}
              </strong>
            </span>
          </div>
        )}
        {suggestion && !suggestion.found && (
          <div className="flex items-start gap-2 bg-stop-dim/40 border border-stop/30 rounded-md px-3 py-2.5 text-[12px] text-text">
            <AlertTriangle size={15} className="text-stop shrink-0 mt-0.5" />
            <span>No available {formatHours(durationMinutes)} slot on this day.</span>
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => setManualMode((m) => !m)}
            className="text-[12px] text-text-faint hover:text-text transition-colors"
          >
            {manualMode ? "Hide manual time" : "Set time manually instead"}
          </button>
          {manualMode && (
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1">
                  Start
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-text-faint mb-1">
                  End
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
                />
              </div>
            </div>
          )}
        </div>

        {conflict.conflict && (
          <div className="flex items-start gap-2 bg-stop-dim/40 border border-stop/30 rounded-md px-3 py-2.5 text-[12px] text-text">
            <AlertTriangle size={15} className="text-stop shrink-0 mt-0.5" />
            <span>
              Conflict — <strong>{conflict.overlapStart}–{conflict.overlapEnd}</strong>{" "}
              already occupied by &quot;{conflict.withTask.title}&quot;.
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={!title.trim() || conflict.conflict}
          className="mt-1 bg-brass text-ink font-medium text-[13px] rounded-md py-2.5 hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {conflict.conflict ? "Resolve conflict to schedule" : "Add Task"}
        </button>
      </form>
    </Modal>
  );
}
