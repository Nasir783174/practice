"use client";

import { useMemo, useState } from "react";
import Modal from "./Modal";
import TimeSlotPicker from "./TimeSlotPicker";
import { useAppData } from "@/lib/AppDataContext";
import { dateToStr, toMinutes } from "@/lib/scheduler";

export default function NewTaskModal({ projectId, projects, onClose, onCreated }) {
  const { tasks, capacityBlocks, addTask } = useAppData();
  const [title, setTitle] = useState("");
  const [selectedProject, setSelectedProject] = useState(projectId || (projects?.[0]?.id ?? ""));
  const [day, setDay] = useState(dateToStr(new Date()));
  const [range, setRange] = useState({ startTime: null, endTime: null });

  const dayObj = useMemo(() => new Date(day + "T00:00:00"), [day]);
  const dow = dayObj.getDay();

  const busyBlocks = useMemo(() => {
    const timedCapacity = capacityBlocks
      .filter((b) => b.days.includes(dow) && b.startTime && b.endTime)
      .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime), label: b.name }));

    const timedTasks = tasks
      .filter((t) => t.day === day && t.startTime && t.endTime && t.status !== "skipped")
      .map((t) => ({ start: toMinutes(t.startTime), end: toMinutes(t.endTime), label: t.title }));

    return [...timedCapacity, ...timedTasks].sort((a, b) => a.start - b.start);
  }, [capacityBlocks, tasks, day, dow]);

  const estimatedMinutes =
    range.startTime && range.endTime ? toMinutes(range.endTime) - toMinutes(range.startTime) : 0;

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !selectedProject) return;
    addTask({
      projectId: selectedProject,
      title: title.trim(),
      estimatedMinutes,
      day,
      startTime: range.startTime,
      endTime: range.endTime,
    });
    onCreated?.();
    onClose();
  };

  return (
    <Modal title="New Task" onClose={onClose} width="max-w-lg">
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

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
            Day
          </label>
          <input
            type="date"
            value={day}
            onChange={(e) => {
              setDay(e.target.value);
              setRange({ startTime: null, endTime: null });
            }}
            className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass"
          />
        </div>

        <TimeSlotPicker busyBlocks={busyBlocks} value={range} onChange={setRange} />

        <button
          type="submit"
          disabled={!title.trim() || !range.startTime}
          className="mt-1 bg-brass text-ink font-medium text-[13px] rounded-md py-2.5 hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {range.startTime ? "Add Task" : "Select a time to continue"}
        </button>
      </form>
    </Modal>
  );
}
