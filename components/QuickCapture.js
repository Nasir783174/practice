"use client";

import { useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { NotebookPen, Send } from "lucide-react";

export default function QuickCapture({ defaultProjectId }) {
  const { projects, addComment } = useAppData();
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState(defaultProjectId || "");
  const [text, setText] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const target = projectId || defaultProjectId;
    if (!text.trim() || !target) return;
    addComment({ projectId: target, text: text.trim() });
    setText("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-[12px] text-text-faint hover:text-brass border border-hairline hover:border-brass/40 rounded-md px-3 py-1.5 transition-colors"
      >
        <NotebookPen size={13} />
        Jot a note for another project
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 border border-brass/40 bg-panel-raised rounded-md px-2 py-1.5"
    >
      {!defaultProjectId && (
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="bg-transparent text-[12px] text-text-dim outline-none shrink-0"
        >
          <option value="">Project…</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}
      <input
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="Type the idea, hit enter…"
        className="flex-1 bg-transparent text-[12px] text-text placeholder:text-text-faint outline-none min-w-0"
      />
      <button type="submit" className="text-brass hover:text-text transition-colors shrink-0">
        <Send size={13} />
      </button>
    </form>
  );
}
