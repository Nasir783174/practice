"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppData } from "@/lib/AppDataContext";
import { formatHours } from "@/lib/scheduler";
import NewTaskModal from "@/components/NewTaskModal";
import QuickCapture from "@/components/QuickCapture";
import TaskNotes from "@/components/TaskNotes";
import SubtaskList from "@/components/SubtaskList";
import { uid } from "@/lib/dataService";
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  MessageSquareText,
  ArrowRightCircle,
  Pencil,
  X,
} from "lucide-react";

export default function ProjectPage() {
  const { id } = useParams();
  const router = useRouter();
  const {
    projects,
    tasks,
    comments,
    editProject,
    removeProject,
    setTaskStatus,
    removeTask,
    resolveCommentById,
    removeComment,
    addTask,
  } = useAppData();
  const [showNewTask, setShowNewTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newGoalText, setNewGoalText] = useState("");

  const project = projects.find((p) => p.id === id);
  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === id).sort((a, b) => (a.day || "").localeCompare(b.day || "")),
    [tasks, id]
  );
  const pendingComments = useMemo(
    () => comments.filter((c) => c.projectId === id && !c.taskId && !c.resolved),
    [comments, id]
  );

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10">
        <p className="text-[13px] text-text-faint">Project not found.</p>
      </div>
    );
  }

  const doneCount = projectTasks.filter((t) => t.status === "done").length;
  const totalEstimated = projectTasks.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
  const doneEstimated = projectTasks
    .filter((t) => t.status === "done")
    .reduce((s, t) => s + (t.estimatedMinutes || 0), 0);

  const toggleGoal = (goalId) => {
    const goals = project.goals.map((g) =>
      g.id === goalId ? { ...g, done: !g.done } : g
    );
    editProject({ ...project, goals });
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    editProject({
      ...project,
      goals: [...project.goals, { id: uid(), text: newGoalText.trim(), done: false }],
    });
    setNewGoalText("");
  };

  const goalsDone = project.goals.filter((g) => g.done).length;

  const convertCommentToTask = (comment) => {
    addTask({
      projectId: id,
      title: comment.text,
      estimatedMinutes: 60,
      day: null,
    });
    resolveCommentById(comment.id);
  };

  const deleteProject = () => {
    if (confirm(`Delete "${project.name}" and all its tasks? This can't be undone.`)) {
      removeProject(project.id);
      router.push("/");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: project.color }}
            />
            <span className="text-[11px] uppercase tracking-wider text-text-faint">
              {project.status}
            </span>
          </div>
          <h1 className="font-display text-[26px] font-semibold text-text">
            {project.name}
          </h1>
        </div>
        <button
          onClick={deleteProject}
          className="text-text-faint hover:text-stop transition-colors"
          aria-label="Delete project"
        >
          <Trash2 size={16} />
        </button>
      </header>

      {/* Progress */}
      <section className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Goals</p>
          <p className="font-mono-num text-[22px] font-semibold text-text">
            {goalsDone}/{project.goals.length}
          </p>
          <p className="text-[11px] text-text-faint mt-0.5">completed</p>
        </div>
        <div className="bg-panel border border-hairline rounded-lg shadow-[0_1px_2px_rgba(20,23,43,0.04)] px-4 py-3.5">
          <p className="text-[10px] uppercase tracking-wider text-text-faint mb-1.5">Time Invested</p>
          <p className="font-mono-num text-[22px] font-semibold text-brass">
            {formatHours(doneEstimated)}
          </p>
          <p className="text-[11px] text-text-faint mt-0.5">
            of {formatHours(totalEstimated)} planned
          </p>
        </div>
      </section>

      {/* Goals */}
      <section className="mb-8">
        <h2 className="font-display text-[15px] font-semibold text-text mb-3">Goals</h2>
        <div className="flex flex-col gap-2 mb-3">
          {project.goals.map((g) => (
            <label
              key={g.id}
              className="flex items-center gap-2.5 border border-hairline rounded-md px-3 py-2 cursor-pointer hover:border-brass/30 transition-colors"
            >
              <input
                type="checkbox"
                checked={g.done}
                onChange={() => toggleGoal(g.id)}
                className="accent-[#3358f4]"
              />
              <span className={`text-[13px] ${g.done ? "line-through text-text-faint" : "text-text"}`}>
                {g.text}
              </span>
            </label>
          ))}
          {project.goals.length === 0 && (
            <p className="text-[12px] text-text-faint">No goals set yet.</p>
          )}
        </div>
        <form onSubmit={addGoal} className="flex gap-2">
          <input
            value={newGoalText}
            onChange={(e) => setNewGoalText(e.target.value)}
            placeholder="Add a goal…"
            className="flex-1 bg-panel-raised border border-hairline rounded-md px-3 py-1.5 text-[12px] text-text placeholder:text-text-faint outline-none focus:border-brass"
          />
          <button
            type="submit"
            className="text-[12px] text-brass hover:text-text px-2 transition-colors"
          >
            Add
          </button>
        </form>
      </section>

      {/* Pending comments / notes */}
      {pendingComments.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-[15px] font-semibold text-text mb-3 flex items-center gap-1.5">
            <MessageSquareText size={15} className="text-brass" />
            Notes waiting for review ({pendingComments.length})
          </h2>
          <div className="flex flex-col gap-2">
            {pendingComments.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-2 bg-panel-raised border border-brass/20 rounded-md px-3 py-2.5"
              >
                <span className="flex-1 text-[13px] text-text">{c.text}</span>
                <button
                  onClick={() => convertCommentToTask(c)}
                  className="text-text-faint hover:text-brass transition-colors shrink-0"
                  title="Convert to task"
                >
                  <ArrowRightCircle size={16} />
                </button>
                <button
                  onClick={() => removeComment(c.id)}
                  className="text-text-faint hover:text-stop transition-colors shrink-0"
                  title="Discard"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tasks */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[15px] font-semibold text-text">Tasks</h2>
        <div className="flex items-center gap-2">
          <QuickCapture defaultProjectId={id} />
          <button
            onClick={() => setShowNewTask(true)}
            className="flex items-center gap-1.5 text-[12px] font-medium bg-brass text-white rounded-md px-3 py-1.5 hover:brightness-110 transition-all"
          >
            <Plus size={13} /> Add Task
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {projectTasks.length === 0 && (
          <p className="text-[13px] text-text-faint py-6 text-center border border-dashed border-hairline rounded-lg">
            No tasks yet for this project.
          </p>
        )}
        {projectTasks.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 border border-hairline rounded-md px-3.5 py-3 ${
              t.status === "done" ? "bg-go-dim/20 border-go/20" : "bg-panel"
            }`}
          >
            <button onClick={() => setTaskStatus(t.id, t.status === "done" ? "pending" : "done")}>
              {t.status === "done" ? (
                <CheckCircle2 size={17} className="text-go" />
              ) : (
                <Circle size={17} className="text-text-faint hover:text-brass transition-colors" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p className={`text-[13px] text-text ${t.status === "done" ? "line-through text-text-faint" : ""}`}>
                {t.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-text-faint font-mono-num">
                {t.day && <span>{t.day}</span>}
                {t.startTime && <span>{t.startTime}–{t.endTime}</span>}
                <span>{formatHours(t.estimatedMinutes || 0)}</span>
              </div>
            </div>
            <TaskNotes task={t} />
            <SubtaskList task={t} />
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
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {showNewTask && (
        <NewTaskModal
          projectId={id}
          projects={[project]}
          onClose={() => setShowNewTask(false)}
        />
      )}

      {editingTask && (
        <NewTaskModal
          task={editingTask}
          projectId={id}
          projects={[project]}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}
