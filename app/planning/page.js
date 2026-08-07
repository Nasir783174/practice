"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { weekDates, dateToStr, formatHours } from "@/lib/scheduler";
import DayLogEditor from "@/components/DayLogEditor";
import {
  CheckCircle2,
  Circle,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  ChevronDown,
} from "lucide-react";

const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function PlanningPage() {
  const { projects, tasks, dayLogs, setTaskStatus } = useAppData();
  const [weekOffset, setWeekOffset] = useState(0);

  const anchor = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const days = useMemo(() => weekDates(anchor), [anchor]);
  const dayStrs = days.map(dateToStr);

  const weekTasks = useMemo(
    () => tasks.filter((t) => t.day && dayStrs.includes(t.day)),
    [tasks, dayStrs]
  );

  const plannedMinutes = weekTasks.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
  const completedMinutes = weekTasks
    .filter((t) => t.status === "done")
    .reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
  const completionPct = plannedMinutes
    ? Math.round((completedMinutes / plannedMinutes) * 100)
    : 0;

  // Find the weekday with the worst completion rate (simple pattern signal)
  const feedback = useMemo(() => {
    const byDow = {}; // 0=Mon..6=Sun
    dayStrs.forEach((ds, i) => {
      const dTasks = weekTasks.filter((t) => t.day === ds);
      if (dTasks.length === 0) return;
      const doneCt = dTasks.filter((t) => t.status === "done").length;
      byDow[i] = { total: dTasks.length, done: doneCt, rate: doneCt / dTasks.length };
    });
    let worst = null;
    Object.entries(byDow).forEach(([i, v]) => {
      if (v.total >= 2 && (!worst || v.rate < worst.rate)) {
        worst = { ...v, day: DAY_SHORT[i] };
      }
    });
    if (worst && worst.rate < 0.5) {
      return `You're consistently missing tasks on ${worst.day}. Consider scheduling lighter or fewer tasks that day.`;
    }
    return null;
  }, [weekTasks, dayStrs]);

  const projectSummaries = projects.map((p) => {
    const pTasks = weekTasks.filter((t) => t.projectId === p.id);
    return { project: p, tasks: pTasks };
  });

  const weekScores = dayStrs.map((ds) => dayLogs[ds]?.score).filter(Boolean);
  const avgMood = weekScores.length
    ? (weekScores.reduce((a, b) => a + b, 0) / weekScores.length).toFixed(1)
    : null;

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-faint mb-1">
            Week {weekNumber(anchor)}
          </p>
          <h1 className="font-display text-[26px] font-semibold text-text">Weekly Planning</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="text-[11px] text-text-faint hover:text-text px-2 transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Planned</p>
          <p className="font-mono-num text-[22px] font-semibold text-text">
            {formatHours(plannedMinutes)}
          </p>
        </div>
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Completed</p>
          <p className="font-mono-num text-[22px] font-semibold text-go">
            {formatHours(completedMinutes)}
          </p>
        </div>
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Completion</p>
          <p className="font-mono-num text-[22px] font-semibold text-brass">{completionPct}%</p>
        </div>
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Avg Mood</p>
          <p className="font-mono-num text-[22px] font-semibold text-text">
            {avgMood ? `${avgMood}/5` : "—"}
          </p>
        </div>
      </section>

      {feedback && (
        <div className="flex items-start gap-2.5 bg-warn/10 border border-warn/30 rounded-lg px-4 py-3 mb-8">
          <TrendingDown size={16} className="text-warn shrink-0 mt-0.5" />
          <div>
            <p className="text-[12px] font-medium text-text mb-0.5">Pattern detected</p>
            <p className="text-[12px] text-text-dim leading-relaxed">{feedback}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6">
        {projectSummaries.map(({ project, tasks: pTasks }) => (
          <div key={project.id}>
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ background: project.color }}
              />
              <h3 className="font-display text-[14px] font-semibold text-text">
                {project.name}
              </h3>
              <span className="text-[11px] text-text-faint font-mono-num">
                {pTasks.filter((t) => t.status === "done").length}/{pTasks.length}
              </span>
            </div>
            {pTasks.length === 0 ? (
              <p className="text-[12px] text-text-faint pl-4">Nothing scheduled this week.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {pTasks
                  .sort((a, b) => a.day.localeCompare(b.day))
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-2.5 pl-1 text-[13px]"
                    >
                      <button onClick={() => setTaskStatus(t.id, t.status === "done" ? "pending" : "done")}>
                        {t.status === "done" ? (
                          <CheckCircle2 size={15} className="text-go" />
                        ) : t.status === "skipped" ? (
                          <SkipForward size={15} className="text-text-faint" />
                        ) : (
                          <Circle size={15} className="text-text-faint" />
                        )}
                      </button>
                      <span
                        className={`flex-1 ${t.status === "done" ? "line-through text-text-faint" : "text-text"}`}
                      >
                        {t.title}
                      </span>
                      <span className="text-[11px] text-text-faint font-mono-num shrink-0">
                        {DAY_SHORT[days.findIndex((d) => dateToStr(d) === t.day)] ?? ""}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-[13px] text-text-faint">Add a project to start planning your week.</p>
        )}
      </div>

      <h2 className="font-display text-[15px] font-semibold text-text mb-3 mt-10">
        Weekly Review
      </h2>
      <div className="flex flex-col gap-1.5">
        {days.map((d, i) => (
          <WeeklyReviewRow
            key={dayStrs[i]}
            dateStr={dayStrs[i]}
            dayLabel={DAY_SHORT[i]}
            dayFull={DAY_FULL[i]}
            date={d}
          />
        ))}
      </div>
    </div>
  );
}

function WeeklyReviewRow({ dateStr, dayLabel, dayFull, date }) {
  const { dayLogs } = useAppData();
  const [open, setOpen] = useState(false);
  const log = dayLogs[dateStr];

  return (
    <div className="border border-hairline rounded-md bg-panel">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left"
      >
        <span className="text-[11px] text-text-faint font-mono-num w-9 shrink-0">{dayLabel}</span>
        <span className="text-[11px] text-text-faint font-mono-num w-8 shrink-0">
          {date.getDate()}
        </span>
        <span className="flex-1 text-[12px] text-text-dim truncate">
          {log?.note ? log.note : <span className="text-text-faint">No reflection yet</span>}
        </span>
        <span className="text-[11px] font-mono-num text-brass shrink-0">
          {log?.score ? `${log.score}/5` : "—"}
        </span>
        <ChevronDown
          size={13}
          className={`text-text-faint transition-transform shrink-0 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-3.5 pb-3">
          <p className="text-[11px] text-text-faint mb-2">{dayFull}</p>
          <DayLogEditor key={dateStr} dateStr={dateStr} />
        </div>
      )}
    </div>
  );
}

function weekNumber(d) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((date - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
    )
  );
}
