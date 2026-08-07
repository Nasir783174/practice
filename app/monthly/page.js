"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { dateToStr, monthLabel, formatHours } from "@/lib/scheduler";
import MonthGrid from "@/components/MonthGrid";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function MonthlyPlanningPage() {
  const { projects, tasks } = useAppData();
  const [monthOffset, setMonthOffset] = useState(0);

  const anchor = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const monthTasks = useMemo(() => {
    const y = anchor.getFullYear();
    const m = anchor.getMonth();
    return tasks.filter((t) => {
      if (!t.day) return false;
      const [ty, tm] = t.day.split("-").map(Number);
      return ty === y && tm === m + 1;
    });
  }, [tasks, anchor]);

  const tasksByDay = useMemo(() => {
    const map = {};
    monthTasks.forEach((t) => {
      map[t.day] = map[t.day] || [];
      map[t.day].push(t);
    });
    return map;
  }, [monthTasks]);

  const plannedMinutes = monthTasks.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
  const completedMinutes = monthTasks
    .filter((t) => t.status === "done")
    .reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
  const completionPct = plannedMinutes ? Math.round((completedMinutes / plannedMinutes) * 100) : 0;

  const projectSummaries = useMemo(
    () =>
      projects
        .map((p) => ({ project: p, tasks: monthTasks.filter((t) => t.projectId === p.id) }))
        .filter((s) => s.tasks.length > 0),
    [projects, monthTasks]
  );

  const todayStr = dateToStr(new Date());

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-faint mb-1">Month Overview</p>
          <h1 className="font-display text-[26px] font-semibold text-text">Monthly Planning</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMonthOffset((m) => m - 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-[13px] text-text font-medium w-36 text-center">{monthLabel(anchor)}</span>
          <button
            onClick={() => setMonthOffset((m) => m + 1)}
            className="p-1.5 border border-hairline rounded-md text-text-faint hover:text-text hover:border-brass/30 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={15} />
          </button>
          <button
            onClick={() => setMonthOffset(0)}
            className="text-[11px] text-text-faint hover:text-text px-2 transition-colors"
          >
            Today
          </button>
        </div>
      </header>

      <section className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Planned" value={formatHours(plannedMinutes)} />
        <StatCard label="Completed" value={formatHours(completedMinutes)} accent="go" />
        <StatCard label="Completion" value={`${completionPct}%`} accent="brass" />
      </section>

      <MonthGrid
        anchor={anchor}
        renderBadge={(dStr, d, inMonth) => {
          if (!inMonth) return null;
          const dayTasks = tasksByDay[dStr] || [];
          if (dayTasks.length === 0) return null;
          const doneCount = dayTasks.filter((t) => t.status === "done").length;
          const isPast = dStr < todayStr;
          let dot = "bg-hairline";
          if (doneCount === dayTasks.length) dot = "bg-go";
          else if (doneCount > 0) dot = "bg-warn";
          else if (isPast) dot = "bg-stop";
          return (
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full inline-block ${dot}`} />
              <span className="text-[9px] text-text-faint font-mono-num">
                {doneCount}/{dayTasks.length}
              </span>
            </div>
          );
        }}
      />

      <div className="flex items-center gap-4 mt-3 mb-8">
        <Legend dot="bg-go" label="All done" />
        <Legend dot="bg-warn" label="Partial" />
        <Legend dot="bg-stop" label="Missed" />
        <Legend dot="bg-hairline" label="Upcoming" />
      </div>

      <h2 className="font-display text-[15px] font-semibold text-text mb-3">By Project</h2>
      <div className="flex flex-col gap-3">
        {projectSummaries.length === 0 && (
          <p className="text-[13px] text-text-faint py-6 text-center border border-dashed border-hairline rounded-lg">
            No tasks scheduled this month yet.
          </p>
        )}
        {projectSummaries.map(({ project, tasks: pTasks }) => {
          const pDone = pTasks.filter((t) => t.status === "done").length;
          const pPlanned = pTasks.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
          const pCompleted = pTasks
            .filter((t) => t.status === "done")
            .reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
          return (
            <div key={project.id} className="border border-hairline rounded-md px-4 py-3 bg-panel">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full inline-block shrink-0"
                    style={{ background: project.color }}
                  />
                  <span className="text-[13px] text-text truncate">{project.name}</span>
                </div>
                <span className="text-[11px] text-text-faint font-mono-num shrink-0">
                  {pDone}/{pTasks.length} tasks
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-panel-raised overflow-hidden">
                <div
                  className="h-full bg-brass rounded-full"
                  style={{ width: `${pPlanned ? Math.round((pCompleted / pPlanned) * 100) : 0}%` }}
                />
              </div>
              <p className="text-[11px] text-text-faint mt-1.5">
                {formatHours(pCompleted)} of {formatHours(pPlanned)} planned
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const color = accent === "go" ? "text-go" : accent === "brass" ? "text-brass" : "text-text";
  return (
    <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
      <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">{label}</p>
      <p className={`font-mono-num text-[22px] font-semibold ${color}`}>{value}</p>
    </div>
  );
}

function Legend({ dot, label }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-text-faint">
      <span className={`w-1.5 h-1.5 rounded-full inline-block ${dot}`} />
      {label}
    </span>
  );
}
