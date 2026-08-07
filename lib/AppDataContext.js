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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount, not derivable from props/state
    setProjects(db.getProjects());
    setTasks(db.getTasks());
    setComments(db.getComments());
    setCapacityBlocks(db.getCapacityBlocks());
    setDayLogs(db.getDayLogs());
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

  const value = {
    ready,
    projects,
    tasks,
    comments,
    capacityBlocks,
    dayLogs,
    addProject,
    editProject,
    removeProject,
    addTask,
    editTask,
    setTaskStatus,
    removeTask,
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
