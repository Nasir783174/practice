"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Modal from "./Modal";
import TimePicker from "./TimePicker";
import DayTimeline from "./DayTimeline";
import { useAppData } from "@/lib/AppDataContext";
import { dateToStr, toMinutes, toHHMM, formatHours, suggestSlot } from "@/lib/scheduler";

// Everything here is optional except the task title. Project, day, and time
// are all opt-in toggles — a task can be nothing more than a name in a
// backlog, or fully scheduled down to the minute, entirely up to the user.
//
// Pass a `task` to edit it in place; omit it to create a new one.
// `initialDay` seeds the day field for a new task (e.g. clicking a day in
// the Calendar view) — ignored when editing since the task's own day wins.
export default function NewTaskModal({ task, projectId, projects, initialDay, onClose, onCreated }) {
  const { tasks, capacityBlocks, addTask, editTask } = useAppData();
  const isEditing = !!task;
  const [title, setTitle] = useState(task?.title || "");
  const [selectedProject, setSelectedProject] = useState(task?.projectId || projectId || "");

  // Day and time are both opt-in. Editing a task that already has one keeps
  // it on; a fresh task (or one seeded from a calendar click) starts with
  // day only when a day was actually implied, time never assumed.
  const [hasDay, setHasDay] = useState(!!(task?.day || initialDay));
  const [hasTime, setHasTime] = useState(!!(task?.startTime && task?.endTime));
  const [day, setDay] = useState(task?.day || initialDay || dateToStr(new Date()));
  const [range, setRange] = useState({
    startTime: task?.startTime || "09:00",
    endTime: task?.endTime || "10:00",
  });
  const [touched, setTouched] = useState(false);
  const firstRun = useRef(true);

  const dayObj = useMemo(() => new Date(day + "T00:00:00"), [day]);
  const dow = dayObj.getDay();

  const tasksForDay = useMemo(
    () => (hasDay ? tasks.filter((t) => t.day === day && t.status !== "skipped" && t.id !== task?.id) : []),
    [tasks, day, task?.id, hasDay]
  );

  // Busy blocks for this day: fixed capacity commitments (that have a clock
  // time) + tasks already scheduled elsewhere — used both to draw the chart
  // and to check the picked time for conflicts. Only meaningful once a day
  // is actually chosen.
  const busyBlocks = useMemo(() => {
    if (!hasDay) return [];
    const timedCapacity = capacityBlocks
      .filter((b) => b.days.includes(dow) && b.startTime && b.endTime)
      .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime), label: b.name }));

    const timedTasks = tasksForDay
      .filter((t) => t.startTime && t.endTime)
      .map((t) => ({ start: toMinutes(t.startTime), end: toMinutes(t.endTime), label: t.title }));

    return [...timedCapacity, ...timedTasks].sort((a, b) => a.start - b.start);
  }, [capacityBlocks, tasksForDay, dow, hasDay]);

  // Whenever the day changes (with time turned on), drop in the next free
  // 1-hour slot instead of leaving whatever was picked for the previous day.
  // Skipped on the very first render when editing, so opening the modal
  // doesn't overwrite the task's already-saved time.
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      if (isEditing) return;
    }
    if (!hasDay || !hasTime) return;
    const suggestion = suggestSlot(dayObj, capacityBlocks, tasksForDay, 60);
    if (suggestion.found) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- picking a fresh default slot when the day/time toggle changes isn't derivable from render
      setRange({ startTime: suggestion.start, endTime: suggestion.end });
    }
    setTouched(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-suggest when the day or the time toggle itself changes
  }, [day, hasTime]);

  const conflict = useMemo(() => {
    if (!hasDay || !hasTime) return null;
    if (!range.startTime || !range.endTime) return null;
    const s = toMinutes(range.startTime);
    const e = toMinutes(range.endTime);
    if (e <= s) return { kind: "order" };
    const hit = busyBlocks.find((b) => s < b.end && b.start < e);
    if (hit) return { kind: "overlap", label: hit.label, start: hit.start, end: hit.end };
    return null;
  }, [range, busyBlocks, hasDay, hasTime]);

  const estimatedMinutes =
    hasDay && hasTime && range.startTime && range.endTime
      ? Math.max(0, toMinutes(range.endTime) - toMinutes(range.startTime))
      : 0;

  const selectionForChart = {
    start: hasTime && range.startTime ? toMinutes(range.startTime) : null,
    end: hasTime && range.endTime ? toMinutes(range.endTime) : null,
  };

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!title.trim() || (hasDay && hasTime && conflict)) return;
    const payload = {
      projectId: selectedProject || null,
      title: title.trim(),
      estimatedMinutes,
      day: hasDay ? day : null,
      startTime: hasDay && hasTime ? range.startTime : null,
      endTime: hasDay && hasTime ? range.endTime : null,
    };
    if (isEditing) {
      editTask({ ...task, ...payload });
    } else {
      addTask(payload);
    }
    onCreated?.();
    onClose();
  };

  return (
    <Modal title={isEditing ? "Edit Task" : "New Task"} onClose={onClose} width="max-w-2xl">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="block text-caption uppercase tracking-wider text-text-faint mb-1.5">
            Task
          </label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Create CGPA Images"
            className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-input text-text placeholder:text-text-faint focus:border-brass outline-none transition-colors"
          />
        </div>

        {!projectId && (
          <div>
            <label className="block text-caption uppercase tracking-wider text-text-faint mb-1.5">
              Project <span className="normal-case text-text-faint/70">(optional)</span>
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-input text-text outline-none focus:border-brass"
            >
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <label className="flex items-center gap-2 text-small text-text-dim cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hasDay}
            onChange={(e) => {
              const checked = e.target.checked;
              setHasDay(checked);
              if (!checked) setHasTime(false);
            }}
            className="w-4 h-4 rounded accent-brass"
          />
          Schedule this for a specific day
        </label>

        {hasDay && (
          <div className="flex flex-col gap-4 border-l-2 border-hairline-soft pl-4">
            <div>
              <label className="block text-caption uppercase tracking-wider text-text-faint mb-1.5">
                Day
              </label>
              <input
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full sm:w-56 bg-panel-raised border border-hairline rounded-md px-3 py-2 text-input text-text font-mono-num outline-none focus:border-brass"
              />
            </div>

            <label className="flex items-center gap-2 text-small text-text-dim cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasTime}
                onChange={(e) => setHasTime(e.target.checked)}
                className="w-4 h-4 rounded accent-brass"
              />
              Set a specific time
            </label>

            {hasTime && (
              <div className="grid sm:grid-cols-[1fr_180px] gap-4 items-start">
                <div className="flex flex-col gap-3">
                  <div className="flex items-end gap-3">
                    <TimePicker
                      label="Start"
                      value={range.startTime}
                      onChange={(startTime) => {
                        setTouched(true);
                        setRange((r) => ({ ...r, startTime }));
                      }}
                      error={touched && conflict}
                    />
                    <span className="text-text-faint text-input pb-2">to</span>
                    <TimePicker
                      label="End"
                      value={range.endTime}
                      onChange={(endTime) => {
                        setTouched(true);
                        setRange((r) => ({ ...r, endTime }));
                      }}
                      error={touched && conflict}
                    />
                  </div>

                  {conflict ? (
                    <p className="text-caption text-stop">
                      {conflict.kind === "order"
                        ? "End time must be after start time."
                        : `That overlaps "${conflict.label}" (${toHHMM(conflict.start)}–${toHHMM(conflict.end)}). Pick a different time.`}
                    </p>
                  ) : (
                    <p className="text-caption text-go">
                      {formatHours(estimatedMinutes)} scheduled, no conflicts.
                    </p>
                  )}
                </div>

                <DayTimeline busyBlocks={busyBlocks} selection={selectionForChart} conflict={!!conflict} />
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={!title.trim() || !!(hasDay && hasTime && conflict)}
          className="mt-1 bg-brass text-white text-btn rounded-md py-2.5 hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isEditing ? "Save Changes" : "Add Task"}
        </button>
      </form>
    </Modal>
  );
}
