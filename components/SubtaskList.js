"use client";

import { useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { ListChecks, Plus, X } from "lucide-react";

export default function SubtaskList({ task }) {
  const { addSubtask, toggleSubtask, removeSubtask } = useAppData();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const subtasks = task.subtasks || [];
  const doneCount = subtasks.filter((s) => s.done).length;

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addSubtask(task.id, text.trim());
    setText("");
  };

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 text-caption transition-colors shrink-0 ${
          subtasks.length > 0 ? "text-brass" : "text-text-faint hover:text-brass"
        }`}
        aria-label="Subtasks"
        title="Subtasks"
      >
        <ListChecks size={13} />
        {subtasks.length > 0 && `${doneCount}/${subtasks.length}`}
      </button>

      {open && (
        <div className="mt-2 border border-hairline-soft rounded-md bg-panel-raised px-3 py-2.5 flex flex-col gap-1.5">
          {subtasks.length === 0 && (
            <p className="text-caption text-text-faint leading-relaxed">
              No subtasks yet. Break this down into steps.
            </p>
          )}
          {subtasks.map((s) => (
            <label key={s.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={s.done}
                onChange={() => toggleSubtask(task.id, s.id)}
                className="accent-[#3358f4]"
              />
              <span
                className={`flex-1 text-small ${s.done ? "line-through text-text-faint" : "text-text-dim"}`}
              >
                {s.text}
              </span>
              <button
                type="button"
                onClick={() => removeSubtask(task.id, s.id)}
                className="text-text-faint hover:text-stop transition-colors shrink-0"
                aria-label="Delete subtask"
              >
                <X size={11} />
              </button>
            </label>
          ))}
          <form onSubmit={submit} className="flex items-center gap-2 mt-1">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a step…"
              className="flex-1 bg-transparent text-small text-text placeholder:text-text-faint outline-none min-w-0 border-b border-hairline-soft focus:border-brass pb-1"
            />
            <button type="submit" className="text-brass hover:text-text transition-colors shrink-0">
              <Plus size={13} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
