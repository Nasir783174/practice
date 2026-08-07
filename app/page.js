"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import {
  dateToStr,
  calculateCapacity,
  formatHours,
  autoScheduleTasks,
} from "@/lib/scheduler";
import CapacityGauge from "@/components/CapacityGauge";
import NewTaskModal from "@/components/NewTaskModal";
import QuickCapture from "@/components/QuickCapture";
import TaskNotes from "@/components/TaskNotes";
import SubtaskList from "@/components/SubtaskList";
import DayLogEditor from "@/components/DayLogEditor";
import {
  Plus,
  CheckCircle2,
  Circle,
  SkipForward,
  Sparkles,
  Pencil,
  Wand2,
  Inbox,
} from "lucide-react";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TodayPage() {
  const { projects, tasks, capacityBlocks, setTaskStatus, applyTaskPlacements } = useAppData();
  const [showNewTask, setShowNewTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [scheduling, setScheduling] = useState(false);

  const today = useMemo(() => new Date(), []);
  const todayStr = dateToStr(today);
  const todayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.day === todayStr)
        .sort((a, b) => (a.startTime || "99:99").localeCompare(b.startTime || "99:99")),
    [tasks, todayStr]
  );
  const capacity = useMemo(
    () => calculateCapacity(todayStr, today, capacityBlocks, todayTasks),
    [todayStr, today, capacityBlocks, todayTasks]
  );

  const projectOf = (id) => projects.find((p) => p.id === id);

  const unscheduledTasks = useMemo(
    () => tasks.filter((t) => !t.day && t.status !== "skipped"),
    [tasks]
  );

  const handleAutoSchedule = () => {
    setScheduling(true);
    const placements = autoScheduleTasks(unscheduledTasks, tasks, capacityBlocks, today, 14);
    applyTaskPlacements(placements);
    setScheduling(false);
  };

  const done = todayTasks.filter((t) => t.status === "done");
  const pending = todayTasks.filter((t) => t.status === "pending");
  const skipped = todayTasks.filter((t) => t.status === "skipped");
  const estimatedTotal = todayTasks.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);

  const greeting = () => {
    const h = today.getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const isEvening = today.getHours() >= 17;

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <header className="mb-8">
        <p className="text-[12px] text-text-faint font-mono-num mb-1">
          {DAY_NAMES[today.getDay()]}, {today.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
        </p>
        <h1 className="font-display text-[26px] font-semibold text-text">
          {greeting()}
        </h1>
      </header>

      {projects.length === 0 ? (
        <EmptyState key="empty" />
      ) : (
        <>
          <section className="grid grid-cols-3 gap-3 mb-8">
            <StatCard
              label={isEvening ? "Today's Score" : "High Priority"}
              value={isEvening ? `${done.length}/${todayTasks.length || 0}` : `${pending.length}`}
              sub={isEvening ? "completed" : "tasks"}
            />
            <StatCard
              label="Estimated Time"
              value={formatHours(estimatedTotal)}
              sub={`${todayTasks.length} task${todayTasks.length === 1 ? "" : "s"}`}
            />
            <StatCard
              label="Free Today"
              value={formatHours(capacity.freeMinutes)}
              sub={capacity.freeMinutes <= 0 ? "fully booked" : "available"}
              accent={capacity.freeMinutes <= 0 ? "stop" : capacity.freeMinutes < 120 ? "warn" : "go"}
            />
          </section>

          <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-5 py-4 mb-8">
            <CapacityGauge capacity={capacity} />
          </div>

          {pending.length > 0 && capacity.freeMinutes > 0 && (
            <p className="text-[13px] text-go mb-6 flex items-center gap-1.5">
              <Sparkles size={13} /> You&apos;re on schedule with {formatHours(capacity.freeMinutes)} to spare.
            </p>
          )}

          {unscheduledTasks.length > 0 && (
            <div className="border border-hairline rounded-lg px-4 py-3.5 mb-8 bg-panel">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Inbox size={15} className="text-warn shrink-0" />
                  <p className="text-[13px] text-text-dim truncate">
                    {unscheduledTasks.length} task{unscheduledTasks.length === 1 ? "" : "s"} waiting for a day
                  </p>
                </div>
                <button
                  onClick={handleAutoSchedule}
                  disabled={scheduling}
                  className="flex items-center gap-1.5 text-[12px] font-medium bg-brass text-white rounded-md px-3 py-1.5 hover:brightness-110 transition-all disabled:opacity-50 shrink-0"
                >
                  <Wand2 size={13} /> Auto-schedule
                </button>
              </div>
              <ul className="mt-2 flex flex-col gap-1">
                {unscheduledTasks.slice(0, 4).map((t) => (
                  <li key={t.id} className="text-[12px] text-text-faint truncate">
                    · {t.title}
                    {projectOf(t.projectId) && <span> — {projectOf(t.projectId).name}</span>}
                  </li>
                ))}
                {unscheduledTasks.length > 4 && (
                  <li className="text-[12px] text-text-faint">and {unscheduledTasks.length - 4} more…</li>
                )}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[15px] font-semibold text-text">
              Today&apos;s Schedule
            </h2>
            <div className="flex items-center gap-2">
              <QuickCapture />
              <button
                onClick={() => setShowNewTask(true)}
                className="flex items-center gap-1.5 text-[12px] font-medium bg-brass text-white rounded-md px-3 py-1.5 hover:brightness-110 transition-all"
              >
                <Plus size={13} /> Add Task
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {todayTasks.length === 0 && (
              <p className="text-[13px] text-text-faint py-6 text-center border border-dashed border-hairline rounded-lg">
                Nothing scheduled today. Add a task to get moving.
              </p>
            )}
            {todayTasks.map((t) => {
              const project = projectOf(t.projectId);
              return (
                <TaskRow
                  key={t.id}
                  task={t}
                  project={project}
                  onStatus={(status) => setTaskStatus(t.id, status)}
                  onEdit={() => setEditingTask(t)}
                />
              );
            })}
          </div>

          <div className="mt-8 border border-hairline rounded-lg px-5 py-4 bg-panel">
            <h2 className="font-display text-[14px] font-semibold text-text mb-3">
              How did today go?
            </h2>
            <DayLogEditor key={todayStr} dateStr={todayStr} />
          </div>
        </>
      )}

      {showNewTask && (
        <NewTaskModal
          projects={projects}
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
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  const color =
    accent === "stop" ? "text-stop" : accent === "warn" ? "text-warn" : accent === "go" ? "text-go" : "text-text";
  return (
    <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
      <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">{label}</p>
      <p className={`font-mono-num text-[22px] font-semibold ${color}`}>{value}</p>
      <p className="text-[11px] text-text-faint mt-0.5">{sub}</p>
    </div>
  );
}

function TaskRow({ task, project, onStatus, onEdit }) {
  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";
  return (
    <div
      className={`flex items-center gap-3 border border-hairline rounded-md px-3.5 py-3 transition-colors ${
        isDone ? "bg-go-dim/20 border-go/20" : isSkipped ? "opacity-50" : "bg-panel"
      }`}
    >
      <button
        onClick={() => onStatus(isDone ? "pending" : "done")}
        className="shrink-0"
        aria-label="Toggle done"
      >
        {isDone ? (
          <CheckCircle2 size={18} className="text-go" />
        ) : (
          <Circle size={18} className="text-text-faint hover:text-brass transition-colors" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-[13px] text-text ${isDone ? "line-through text-text-faint" : ""}`}>
          {task.title}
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
          {task.startTime && (
            <span className="text-[11px] text-text-faint font-mono-num">
              {task.startTime}–{task.endTime}
            </span>
          )}
        </div>
      </div>
      <SubtaskList task={task} />
      <TaskNotes task={task} />
      <button
        onClick={onEdit}
        className="text-text-faint hover:text-brass transition-colors shrink-0"
        aria-label="Edit task"
        title="Edit"
      >
        <Pencil size={14} />
      </button>
      {!isDone && !isSkipped && (
        <button
          onClick={() => onStatus("skipped")}
          className="text-text-faint hover:text-warn transition-colors shrink-0"
          aria-label="Skip"
          title="Mark as skipped"
        >
          <SkipForward size={15} />
        </button>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-hairline rounded-lg px-6 py-14 text-center">
      <p className="font-display text-[16px] text-text mb-2">No projects yet</p>
      <p className="text-[13px] text-text-faint max-w-sm mx-auto leading-relaxed">
        Add your first project from the sidebar to start setting goals, scheduling
        tasks, and tracking real capacity instead of wishful thinking.
      </p>
    </div>
  );
}
