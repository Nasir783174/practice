"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

export default function Modal({ title, onClose, children, width = "max-w-md" }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${width} bg-panel border border-hairline rounded-lg shadow-xl shadow-black/10`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline-soft">
          <h2 className="font-display font-semibold text-[15px] text-text">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-text-faint hover:text-text transition-colors"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
