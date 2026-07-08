"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TooltipProps {
  label: string;
  keys?: string[];
  children: React.ReactNode;
}

export function Tooltip({ label, keys, children }: TooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  function show() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ top: rect.top + rect.height / 2, left: rect.right + 8 });
  }

  function hide() {
    setPos(null);
  }

  return (
    <div
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={hide}
      className="w-full"
    >
      {children}
      {pos &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[100] -translate-y-1/2 flex items-center gap-1.5 bg-neutral-800 text-white text-xs rounded-md px-2 py-1.5 whitespace-nowrap shadow-lg pointer-events-none"
          >
            {label}
            {keys?.map((k, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-neutral-400">then</span>}
                <kbd className="px-1 py-0.5 rounded bg-neutral-600 text-[10px] font-sans">
                  {k}
                </kbd>
              </span>
            ))}
          </span>,
          document.body
        )}
    </div>
  );
}
