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
  const { projects, tasks, capacityBlocks, settings, setTaskStatus, applyTaskPlacements } = useAppData();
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
  const dailyCapacityMinutes =
    settings.dailyWorkingHours != null ? settings.dailyWorkingHours * 60 : null;
  const capacity = useMemo(
    () => calculateCapacity(todayStr, today, capacityBlocks, todayTasks, dailyCapacityMinutes),
    [todayStr, today, capacityBlocks, todayTasks, dailyCapacityMinutes]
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
  const isFreshStart = projects.length === 0 && tasks.length === 0;

  return (
    <div className="w-full px-8 lg:px-12 py-10">
      <header className="mb-8">
        <p className="text-caption text-text-faint font-mono-num mb-1">
          {DAY_NAMES[today.getDay()]}, {today.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
        </p>
        <h1 className="h3 text-text">
          {greeting()}
        </h1>
      </header>

      {isFreshStart && <WelcomeBanner />}

      {/* ── Today's Schedule — the main event, shown boldly the moment the
          dashboard opens, whatever's already set for today. ── */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="h4 text-text">
          Today&apos;s Schedule
        </h2>
        <div className="flex items-center gap-2">
          <QuickCapture />
          <button
            onClick={() => setShowNewTask(true)}
            className="flex items-center gap-1.5 text-btn bg-brass text-white rounded-md px-3.5 py-2 hover:brightness-110 transition-all"
          >
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 mb-8">
        {todayTasks.length === 0 && (
          <p className="text-small text-text-faint py-10 text-center border border-dashed border-hairline rounded-lg">
            Nothing scheduled today. Add a task to get moving — a project, day,
            and time are all optional.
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
          value={capacity.configured ? formatHours(capacity.freeMinutes) : "—"}
          sub={
            !capacity.configured
              ? "set working hours"
              : capacity.freeMinutes <= 0
                ? "fully booked"
                : "available"
          }
          accent={
            !capacity.configured
              ? undefined
              : capacity.freeMinutes <= 0
                ? "stop"
                : capacity.freeMinutes < 120
                  ? "warn"
                  : "go"
          }
        />
      </section>

      <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-5 py-4 mb-8">
        <CapacityGauge capacity={capacity} />
      </div>

      {pending.length > 0 && capacity.configured && capacity.freeMinutes > 0 && (
        <p className="text-small text-go mb-6 flex items-center gap-1.5">
          <Sparkles size={13} /> You&apos;re on schedule with {formatHours(capacity.freeMinutes)} to spare.
        </p>
      )}

      {unscheduledTasks.length > 0 && (
        <div className="border border-hairline rounded-lg px-4 py-3.5 mb-8 bg-panel">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Inbox size={15} className="text-warn shrink-0" />
              <p className="text-small text-text-dim truncate">
                {unscheduledTasks.length} task{unscheduledTasks.length === 1 ? "" : "s"} waiting for a day
              </p>
            </div>
            <button
              onClick={handleAutoSchedule}
              disabled={scheduling}
              className="flex items-center gap-1.5 text-btn bg-brass text-white rounded-md px-3 py-1.5 hover:brightness-110 transition-all disabled:opacity-50 shrink-0"
            >
              <Wand2 size={13} /> Auto-schedule
            </button>
          </div>
          <ul className="mt-2 flex flex-col gap-1">
            {unscheduledTasks.slice(0, 4).map((t) => (
              <li key={t.id} className="text-small text-text-faint truncate">
                · {t.title}
                {projectOf(t.projectId) && <span> — {projectOf(t.projectId).name}</span>}
              </li>
            ))}
            {unscheduledTasks.length > 4 && (
              <li className="text-small text-text-faint">and {unscheduledTasks.length - 4} more…</li>
            )}
          </ul>
        </div>
      )}

      <div className="border border-hairline rounded-lg px-5 py-4 bg-panel">
        <h2 className="h6 text-text mb-3">
          How did today go?
        </h2>
        <DayLogEditor key={todayStr} dateStr={todayStr} />
      </div>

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

function WelcomeBanner() {
  return (
    <div className="border border-dashed border-hairline rounded-lg px-6 py-8 text-center mb-8">
      <p className="h6 text-text mb-2">Nothing set up yet</p>
      <p className="text-small text-text-faint max-w-sm mx-auto leading-relaxed">
        Add a task straight from here, no project required — or start a
        project from the sidebar if you want to group work together.
      </p>
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  const color =
    accent === "stop" ? "text-stop" : accent === "warn" ? "text-warn" : accent === "go" ? "text-go" : "text-text";
  return (
    <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
      <p className="text-caption uppercase tracking-wider text-text-faint mb-1.5">{label}</p>
      <p className={`text-stat font-mono-num ${color}`}>{value}</p>
      <p className="text-caption text-text-faint mt-0.5">{sub}</p>
    </div>
  );
}

// Bigger, bolder than the old compact row — this is the first thing the
// user sees on opening the dashboard, so today's tasks should read clearly
// at a glance instead of blending into a thin list.
function TaskRow({ task, project, onStatus, onEdit }) {
  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";
  return (
    <div
      className={`flex items-center gap-4 border rounded-lg px-4 py-4 transition-colors ${
        isDone
          ? "bg-go-dim/20 border-go/20"
          : isSkipped
            ? "opacity-50 border-hairline bg-panel"
            : "border-hairline bg-panel shadow-[0_1px_2px_rgba(20,23,43,0.04)]"
      }`}
      style={!isDone && !isSkipped && project ? { borderLeft: `3px solid ${project.color}` } : undefined}
    >
      <button
        onClick={() => onStatus(isDone ? "pending" : "done")}
        className="shrink-0"
        aria-label="Toggle done"
      >
        {isDone ? (
          <CheckCircle2 size={22} className="text-go" />
        ) : (
          <Circle size={22} className="text-text-faint hover:text-brass transition-colors" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`h6 text-text truncate ${isDone ? "line-through text-text-faint" : ""}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-2.5 mt-1 flex-wrap">
          {project ? (
            <span className="flex items-center gap-1 text-small text-text-dim">
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ background: project.color }}
              />
              {project.name}
            </span>
          ) : (
            <span className="text-small text-text-faint">No project</span>
          )}
          {task.startTime ? (
            <span className="text-small text-brass font-mono-num">
              {task.startTime}–{task.endTime}
            </span>
          ) : (
            <span className="text-small text-text-faint">No time set</span>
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
        <Pencil size={16} />
      </button>
      {!isDone && !isSkipped && (
        <button
          onClick={() => onStatus("skipped")}
          className="text-text-faint hover:text-warn transition-colors shrink-0"
          aria-label="Skip"
          title="Mark as skipped"
        >
          <SkipForward size={17} />
        </button>
      )}
    </div>
  );
}
