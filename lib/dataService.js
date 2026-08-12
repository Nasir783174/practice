// ─────────────────────────────────────────────────────────────
// DATA LAYER — every read/write in the app goes through here.
//
// Right now this talks to localStorage. When you're ready to add
// login, replace the bodies of these functions with Supabase calls
// (the function names + shapes can stay the same) and nothing in
// /components or /app needs to change.
// ─────────────────────────────────────────────────────────────

const KEYS = {
  projects: "pos_projects",
  tasks: "pos_tasks",
  comments: "pos_comments",
  capacityBlocks: "pos_capacity_blocks",
  dayLogs: "pos_day_logs", // { [dateStr]: { score, note } }
  settings: "pos_settings",
};

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// ---------- Projects ----------
export function getProjects() {
  return read(KEYS.projects, []);
}

export function saveProject(project) {
  const all = getProjects();
  const idx = all.findIndex((p) => p.id === project.id);
  if (idx >= 0) all[idx] = project;
  else all.push(project);
  write(KEYS.projects, all);
  return project;
}

export function createProject({ name, color, goals }) {
  const project = {
    id: uid(),
    name,
    color: color || "#3358f4",
    status: "Active",
    goals: (goals || []).map((g) => ({ id: uid(), text: g, done: false })),
    createdAt: new Date().toISOString(),
  };
  return saveProject(project);
}

export function deleteProject(id) {
  write(KEYS.projects, getProjects().filter((p) => p.id !== id));
  write(KEYS.tasks, getTasks().filter((t) => t.projectId !== id));
  write(KEYS.comments, getComments().filter((c) => c.projectId !== id));
}

// ---------- Tasks ----------
export function getTasks() {
  return read(KEYS.tasks, []);
}

export function getTasksByProject(projectId) {
  return getTasks().filter((t) => t.projectId === projectId);
}

export function getTasksByDay(dateStr) {
  return getTasks().filter((t) => t.day === dateStr);
}

export function saveTask(task) {
  const all = getTasks();
  const idx = all.findIndex((t) => t.id === task.id);
  if (idx >= 0) all[idx] = task;
  else all.push(task);
  write(KEYS.tasks, all);
  return task;
}

export function createTask({ projectId, title, estimatedMinutes, day, startTime, endTime }) {
  const task = {
    id: uid(),
    projectId,
    title,
    estimatedMinutes,
    day,
    startTime: startTime || null,
    endTime: endTime || null,
    status: "pending", // pending | done | skipped
    subtasks: [],
    createdAt: new Date().toISOString(),
  };
  return saveTask(task);
}

export function updateTaskStatus(id, status) {
  const task = getTasks().find((t) => t.id === id);
  if (!task) return;
  task.status = status;
  saveTask(task);
}

export function deleteTask(id) {
  write(KEYS.tasks, getTasks().filter((t) => t.id !== id));
}

// ---------- Comments (cross-project quick capture) ----------
export function getComments() {
  return read(KEYS.comments, []);
}

export function getCommentsByProject(projectId) {
  return getComments().filter((c) => c.projectId === projectId);
}

export function createComment({ projectId, taskId, text }) {
  const comment = {
    id: uid(),
    projectId,
    taskId: taskId || null,
    text,
    createdAt: new Date().toISOString(),
    resolved: false,
  };
  const all = getComments();
  all.unshift(comment);
  write(KEYS.comments, all);
  return comment;
}

export function getCommentsByTask(taskId) {
  return getComments().filter((c) => c.taskId === taskId);
}

export function resolveComment(id) {
  const all = getComments();
  const c = all.find((x) => x.id === id);
  if (c) c.resolved = true;
  write(KEYS.comments, all);
}

export function deleteComment(id) {
  write(KEYS.comments, getComments().filter((c) => c.id !== id));
}

// ---------- Capacity blocks (recurring fixed commitments) ----------
export function getCapacityBlocks() {
  return read(KEYS.capacityBlocks, [
    { id: uid(), name: "Sleep", hours: 7, days: [0, 1, 2, 3, 4, 5, 6] },
  ]);
}

export function saveCapacityBlocks(blocks) {
  write(KEYS.capacityBlocks, blocks);
}

// ---------- Day logs (evening score) ----------
export function getDayLogs() {
  return read(KEYS.dayLogs, {});
}

export function saveDayLog(dateStr, log) {
  const all = getDayLogs();
  all[dateStr] = { ...(all[dateStr] || {}), ...log };
  write(KEYS.dayLogs, all);
}

// ---------- Settings (user-defined, manual — nothing auto-assumed) ----------
// dailyWorkingHours: null until the user explicitly sets it. We never guess
// this from a 24h day — free-hour math stays hidden until the user tells us
// how many hours they actually want to work.
export function getSettings() {
  return read(KEYS.settings, { dailyWorkingHours: null });
}

export function saveSettings(settings) {
  const current = getSettings();
  const next = { ...current, ...settings };
  write(KEYS.settings, next);
  return next;
}

export function exportAllData() {
  return {
    projects: getProjects(),
    tasks: getTasks(),
    comments: getComments(),
    capacityBlocks: getCapacityBlocks(),
    dayLogs: getDayLogs(),
    settings: getSettings(),
  };
}
