"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  CalendarDays,
  CalendarRange,
  Calendar,
  Gauge,
  Plus,
  Circle,
  MessageSquareText,
} from "lucide-react";
import { useAppData } from "@/lib/AppDataContext";
import { dateToStr, calculateCapacity, formatHours } from "@/lib/scheduler";
import NewProjectModal from "./NewProjectModal";
import CapacityGauge from "./CapacityGauge";

export default function Shell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, projects, tasks, comments, capacityBlocks, settings } = useAppData();
  const [showNewProject, setShowNewProject] = useState(false);

  const today = useMemo(() => new Date(), []);
  const todayStr = dateToStr(today);
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.day === todayStr),
    [tasks, todayStr]
  );
  const dailyCapacityMinutes =
    settings.dailyWorkingHours != null ? settings.dailyWorkingHours * 60 : null;
  const capacity = useMemo(
    () => calculateCapacity(todayStr, today, capacityBlocks, todayTasks, dailyCapacityMinutes),
    [todayStr, today, capacityBlocks, todayTasks, dailyCapacityMinutes]
  );

  const commentCountFor = (projectId) =>
    comments.filter((c) => c.projectId === projectId && !c.resolved).length;

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-text-faint text-small font-mono-num">
        loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-ink">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-hairline bg-panel flex flex-col h-screen sticky top-0">
        <div className="px-5 pt-6 pb-5 border-b border-hairline-soft">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-brass/15 border border-brass/40 flex items-center justify-center">
              <Gauge size={15} className="text-brass" strokeWidth={2} />
            </div>
            <span className="h6 tracking-tight text-text">
              Command
            </span>
          </div>
          <p className="text-caption text-text-faint mt-1.5 leading-snug">
            Real capacity, not wishful thinking.
          </p>
        </div>

        <nav className="px-3 pt-4 flex flex-col gap-0.5">
          <SidebarLink
            href="/"
            active={pathname === "/"}
            icon={<Compass size={15} />}
            label="Today"
          />
          <SidebarLink
            href="/planning"
            active={pathname === "/planning"}
            icon={<CalendarDays size={15} />}
            label="Weekly Planning"
          />
          <SidebarLink
            href="/monthly"
            active={pathname === "/monthly"}
            icon={<CalendarRange size={15} />}
            label="Monthly Planning"
          />
          <SidebarLink
            href="/calendar"
            active={pathname === "/calendar"}
            icon={<Calendar size={15} />}
            label="Calendar"
          />
          <SidebarLink
            href="/capacity"
            active={pathname === "/capacity"}
            icon={<Gauge size={15} />}
            label="Capacity"
          />
        </nav>

        <div className="px-5 pt-6 pb-2 flex items-center justify-between">
          <span className="text-caption uppercase tracking-wider text-text-faint">
            Projects
          </span>
          <button
            onClick={() => setShowNewProject(true)}
            className="text-text-faint hover:text-brass transition-colors"
            aria-label="New project"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {projects.length === 0 && (
            <p className="text-small text-text-faint px-2 py-3 leading-relaxed">
              No projects yet. Add your first one to start tracking goals and time.
            </p>
          )}
          <div className="flex flex-col gap-0.5">
            {projects.map((p) => {
              const pendingComments = commentCountFor(p.id);
              const active = pathname === `/projects/${p.id}`;
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-md text-nav transition-colors ${
                    active
                      ? "bg-panel-raised text-text"
                      : "text-text-dim hover:bg-panel-raised/60 hover:text-text"
                  }`}
                >
                  <Circle
                    size={8}
                    fill={p.color}
                    strokeWidth={0}
                    className="shrink-0"
                  />
                  <span className="truncate flex-1">{p.name}</span>
                  {pendingComments > 0 && (
                    <span className="flex items-center gap-0.5 text-badge text-brass font-mono-num shrink-0">
                      <MessageSquareText size={11} />
                      {pendingComments}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="border-t border-hairline-soft px-5 py-4">
          <CapacityGauge capacity={capacity} compact />
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">{children}</main>

      {showNewProject && (
        <NewProjectModal
          onClose={() => setShowNewProject(false)}
          onCreated={(p) => {
            setShowNewProject(false);
            router.push(`/projects/${p.id}`);
          }}
        />
      )}
    </div>
  );
}

function SidebarLink({ href, active, icon, label }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-nav transition-colors ${
        active
          ? "bg-panel-raised text-text"
          : "text-text-dim hover:bg-panel-raised/60 hover:text-text"
      }`}
    >
      <span className={active ? "text-brass" : "text-text-faint"}>{icon}</span>
      {label}
    </Link>
  );
}
