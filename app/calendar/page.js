"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { dateToStr, monthLabel } from "@/lib/scheduler";
import MonthGrid from "@/components/MonthGrid";
import NewTaskModal from "@/components/NewTaskModal";
import TaskNotes from "@/components/TaskNotes";
import SubtaskList from "@/components/SubtaskList";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
} from "lucide-react";

export default function CalendarPage() {
  const { projects, tasks, setTaskStatus, removeTask } = useAppData();
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(dateToStr(new Date()));
  const [showNewTask, setShowNewTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const anchor = useMemo(() => {
    const d = new Date();
    d.setDate(1); // pin to the 1st first so adding months never overflows into a different month
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const projectOf = (id) => projects.find((p) => p.id === id);

  const tasksByDay = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (!t.day) return;
      map[t.day] = map[t.day] || [];
      map[t.day].push(t);
    });
    return map;
  }, [tasks]);

  const selectedTasks = useMemo(
    () =>
      (tasksByDay[selectedDay] || []).sort((a, b) =>
        (a.startTime || "99:99").localeCompare(b.startTime || "99:99"),
      ),
    [tasksByDay, selectedDay],
  );

  const selectedLabel = new Date(selectedDay + "T00:00:00").toLocaleDateString(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
    },
  );

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-[26px] font-semibold text-text">
          Calendar
        </h1>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMonthOffset((m) => m - 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-[13px] text-text font-medium w-36 text-center">
            {monthLabel(anchor)}
          </span>
          <button
            onClick={() => setMonthOffset((m) => m + 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={15} />
          </button>
          <button
            onClick={() => {
              setMonthOffset(0);
              setSelectedDay(dateToStr(new Date()));
            }}
            className="text-[11px] text-text-faint hover:text-text px-2 transition-colors"
          >
            Today
          </button>
        </div>
      </header>

      {projects.length === 0 ? (
        <p className="text-[13px] text-text-faint py-14 text-center border border-dashed border-hairline rounded-lg">
          Add your first project from the sidebar before scheduling on the
          calendar.
        </p>
      ) : (
        <>
          <MonthGrid
            anchor={anchor}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            renderBadge={(dStr) => {
              const dayTasks = tasksByDay[dStr] || [];
              if (dayTasks.length === 0) return null;
              const projectColors = [
                ...new Set(
                  dayTasks
                    .map((t) => projectOf(t.projectId)?.color)
                    .filter(Boolean),
                ),
              ];
              return (
                <div className="flex flex-wrap items-center gap-0.5">
                  {projectColors.slice(0, 4).map((c, i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{ background: c }}
                    />
                  ))}
                  {dayTasks.length > 4 && (
                    <span className="text-[8px] text-text-faint ml-0.5">
                      +{dayTasks.length - 4}
                    </span>
                  )}
                </div>
              );
            }}
          />

          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-[15px] font-semibold text-text">
                {selectedLabel}
              </h2>
              <button
                onClick={() => setShowNewTask(true)}
                className="flex items-center gap-1.5 text-[12px] font-medium bg-brass text-white rounded-md px-3 py-1.5 hover:brightness-110 transition-all"
              >
                <Plus size={13} /> Add Task
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {selectedTasks.length === 0 && (
                <p className="text-[13px] text-text-faint py-6 text-center border border-dashed border-hairline rounded-lg">
                  Nothing scheduled this day.
                </p>
              )}
              {selectedTasks.map((t) => {
                const project = projectOf(t.projectId);
                const isDone = t.status === "done";
                return (
                  <div
                    key={t.id}
                    className={`flex items-center gap-3 border border-hairline rounded-md px-3.5 py-3 ${
                      isDone ? "bg-go-dim/20 border-go/20" : "bg-panel"
                    }`}
                  >
                    <button
                      onClick={() =>
                        setTaskStatus(t.id, isDone ? "pending" : "done")
                      }
                      className="shrink-0"
                      aria-label="Toggle done"
                    >
                      {isDone ? (
                        <CheckCircle2 size={18} className="text-go" />
                      ) : (
                        <Circle
                          size={18}
                          className="text-text-faint hover:text-brass transition-colors"
                        />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-[13px] text-text ${isDone ? "line-through text-text-faint" : ""}`}
                      >
                        {t.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {project && (
                          <span className="flex items-center gap-1 text-[11px] text-text-faint">
                            <span
                              className="w-1.5 h-1.5 rounded-full inline-block"
                              style={{ background: project.color }}
                            />
                            {project.name}
                          </span>
                        )}
                        {t.startTime && (
                          <span className="text-[11px] text-text-faint font-mono-num">
                            {t.startTime}–{t.endTime}
                          </span>
                        )}
                      </div>
                    </div>
                    <SubtaskList task={t} />
                    <TaskNotes task={t} />
                    <button
                      onClick={() => setEditingTask(t)}
                      className="text-text-faint hover:text-brass transition-colors shrink-0"
                      aria-label="Edit task"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => removeTask(t.id)}
                      className="text-text-faint hover:text-stop transition-colors shrink-0"
                      aria-label="Delete task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {showNewTask && (
            <NewTaskModal
              projects={projects}
              initialDay={selectedDay}
              onClose={() => setShowNewTask(false)}
            />
          )}
          {editingTask && (
            <NewTaskModal
              task={editingTask}
              projects={projects}
              onClose={() => setEditingTask(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
