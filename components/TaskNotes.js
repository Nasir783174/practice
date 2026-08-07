"use client";

import { useState } from "react";
import { useAppData } from "@/lib/AppDataContext";
import { MessageSquareText, Send, X } from "lucide-react";

// A quick-capture thread attached to a single task — for the "I'm doing
// something else and just thought of this" moments. Separate from the
// project-level Notes queue (QuickCapture), which isn't tied to one task.
export default function TaskNotes({ task }) {
  const { comments, addComment, removeComment } = useAppData();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  const notes = comments.filter((c) => c.taskId === task.id);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment({ projectId: task.projectId, taskId: task.id, text: text.trim() });
    setText("");
  };

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 text-[11px] transition-colors shrink-0 ${
          notes.length > 0 ? "text-brass" : "text-text-faint hover:text-brass"
        }`}
        aria-label="Notes on this task"
        title="Notes on this task"
      >
        <MessageSquareText size={13} />
        {notes.length > 0 && notes.length}
      </button>

      {open && (
        <div className="mt-2 border border-hairline-soft rounded-md bg-panel-raised px-3 py-2.5 flex flex-col gap-2">
          {notes.length === 0 && (
            <p className="text-[11px] text-text-faint leading-relaxed">
              No notes yet. Jot something down whenever it comes to mind.
            </p>
          )}
          {notes.map((n) => (
            <div key={n.id} className="flex items-start gap-2">
              <p className="flex-1 text-[12px] text-text-dim leading-snug">{n.text}</p>
              <button
                onClick={() => removeComment(n.id)}
                className="text-text-faint hover:text-stop transition-colors shrink-0"
                aria-label="Delete note"
              >
                <X size={12} />
              </button>
            </div>
          ))}
          <form onSubmit={submit} className="flex items-center gap-2">
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              placeholder="Add a note…"
              className="flex-1 bg-transparent text-[12px] text-text placeholder:text-text-faint outline-none min-w-0 border-b border-hairline-soft focus:border-brass pb-1"
            />
            <button type="submit" className="text-brass hover:text-text transition-colors shrink-0">
              <Send size={12} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
