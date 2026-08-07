"use client";

import { useState } from "react";
import Modal from "./Modal";
import { useAppData } from "@/lib/AppDataContext";
import { Plus, X } from "lucide-react";

const PALETTE = ["#3358f4", "#f2874a", "#1f9d6b", "#a874e8", "#3fb6c9", "#e6524d"];

export default function NewProjectModal({ onClose, onCreated }) {
  const { addProject } = useAppData();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PALETTE[0]);
  const [goals, setGoals] = useState([""]);

  const updateGoal = (i, val) => {
    const next = [...goals];
    next[i] = val;
    setGoals(next);
  };

  const addGoalField = () => setGoals([...goals, ""]);
  const removeGoalField = (i) => setGoals(goals.filter((_, idx) => idx !== i));

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const project = addProject({
      name: name.trim(),
      color,
      goals: goals.map((g) => g.trim()).filter(Boolean),
    });
    onCreated(project);
  };

  return (
    <Modal title="New Project" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
            Name
          </label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. CGPA Calculator"
            className="w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text placeholder:text-text-faint focus:border-brass outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
            Color
          </label>
          <div className="flex gap-2">
            {PALETTE.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor(c)}
                className="w-6 h-6 rounded-full transition-transform"
                style={{
                  background: c,
                  outline: color === c ? "2px solid var(--text)" : "none",
                  outlineOffset: "2px",
                  transform: color === c ? "scale(1.1)" : "scale(1)",
                }}
                aria-label={`Choose color ${c}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
            Goals
          </label>
          <div className="flex flex-col gap-2">
            {goals.map((g, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={g}
                  onChange={(e) => updateGoal(i, e.target.value)}
                  placeholder="e.g. Publish 20 blogs"
                  className="flex-1 bg-panel-raised border border-hairline rounded-md px-3 py-2 text-[13px] text-text placeholder:text-text-faint focus:border-brass outline-none transition-colors"
                />
                {goals.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeGoalField(i)}
                    className="text-text-faint hover:text-stop transition-colors px-1"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addGoalField}
            className="flex items-center gap-1 text-[12px] text-brass hover:text-text mt-2 transition-colors"
          >
            <Plus size={13} /> Add goal
          </button>
        </div>

        <button
          type="submit"
          className="mt-2 bg-brass text-white font-medium text-[13px] rounded-md py-2.5 hover:brightness-110 transition-all"
        >
          Create Project
        </button>
      </form>
    </Modal>
  );
}
