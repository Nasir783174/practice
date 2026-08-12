"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as db from "./dataService";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [comments, setComments] = useState([]);
  const [capacityBlocks, setCapacityBlocks] = useState([]);
  const [dayLogs, setDayLogs] = useState({});
  const [settings, setSettings] = useState({ dailyWorkingHours: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount, not derivable from props/state
    setProjects(db.getProjects());
    setTasks(db.getTasks());
    setComments(db.getComments());
    setCapacityBlocks(db.getCapacityBlocks());
    setDayLogs(db.getDayLogs());
    setSettings(db.getSettings());
    setReady(true);
  }, []);

  // ---- projects ----
  const addProject = useCallback((data) => {
    const p = db.createProject(data);
    setProjects(db.getProjects());
    return p;
  }, []);

  const editProject = useCallback((project) => {
    db.saveProject(project);
    setProjects(db.getProjects());
  }, []);

  const removeProject = useCallback((id) => {
    db.deleteProject(id);
    setProjects(db.getProjects());
    setTasks(db.getTasks());
    setComments(db.getComments());
  }, []);

  // ---- tasks ----
  const addTask = useCallback((data) => {
    const t = db.createTask(data);
    setTasks(db.getTasks());
    return t;
  }, []);

  const editTask = useCallback((task) => {
    db.saveTask(task);
    setTasks(db.getTasks());
  }, []);

  const setTaskStatus = useCallback((id, status) => {
    db.updateTaskStatus(id, status);
    setTasks(db.getTasks());
  }, []);

  const removeTask = useCallback((id) => {
    db.deleteTask(id);
    setTasks(db.getTasks());
  }, []);

  // ---- subtasks (stored inline on the task) ----
  const addSubtask = useCallback((taskId, text) => {
    const task = db.getTasks().find((t) => t.id === taskId);
    if (!task) return;
    const subtasks = [...(task.subtasks || []), { id: db.uid(), text, done: false }];
    db.saveTask({ ...task, subtasks });
    setTasks(db.getTasks());
  }, []);

  const toggleSubtask = useCallback((taskId, subtaskId) => {
    const task = db.getTasks().find((t) => t.id === taskId);
    if (!task) return;
    const subtasks = (task.subtasks || []).map((s) =>
      s.id === subtaskId ? { ...s, done: !s.done } : s
    );
    db.saveTask({ ...task, subtasks });
    setTasks(db.getTasks());
  }, []);

  const removeSubtask = useCallback((taskId, subtaskId) => {
    const task = db.getTasks().find((t) => t.id === taskId);
    if (!task) return;
    const subtasks = (task.subtasks || []).filter((s) => s.id !== subtaskId);
    db.saveTask({ ...task, subtasks });
    setTasks(db.getTasks());
  }, []);

  // ---- bulk placement, used by auto-scheduling ----
  const applyTaskPlacements = useCallback((placements) => {
    const all = db.getTasks();
    placements.forEach((p) => {
      if (!p.day) return; // couldn't find a slot for this one
      const task = all.find((t) => t.id === p.taskId);
      if (!task) return;
      db.saveTask({ ...task, day: p.day, startTime: p.startTime, endTime: p.endTime });
    });
    setTasks(db.getTasks());
  }, []);

  // ---- comments ----
  const addComment = useCallback((data) => {
    const c = db.createComment(data);
    setComments(db.getComments());
    return c;
  }, []);

  const resolveCommentById = useCallback((id) => {
    db.resolveComment(id);
    setComments(db.getComments());
  }, []);

  const removeComment = useCallback((id) => {
    db.deleteComment(id);
    setComments(db.getComments());
  }, []);

  // ---- capacity ----
  const updateCapacityBlocks = useCallback((blocks) => {
    db.saveCapacityBlocks(blocks);
    setCapacityBlocks(blocks);
  }, []);

  // ---- day logs ----
  const logDay = useCallback((dateStr, log) => {
    db.saveDayLog(dateStr, log);
    setDayLogs(db.getDayLogs());
  }, []);

  // ---- settings (manual, user-defined) ----
  const updateSettings = useCallback((patch) => {
    const next = db.saveSettings(patch);
    setSettings(next);
  }, []);

  const value = {
    ready,
    projects,
    tasks,
    comments,
    capacityBlocks,
    dayLogs,
    settings,
    updateSettings,
    addProject,
    editProject,
    removeProject,
    addTask,
    editTask,
    setTaskStatus,
    removeTask,
    addSubtask,
    toggleSubtask,
    removeSubtask,
    applyTaskPlacements,
    addComment,
    resolveCommentById,
    removeComment,
    updateCapacityBlocks,
    logDay,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
