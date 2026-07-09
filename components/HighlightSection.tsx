"use client";

import { useState } from "react";
import { Highlight } from "@/lib/types";
import { PlusIcon, StarIcon } from "./icons";

interface HighlightSectionProps {
  highlights: Highlight[];
  onAdd: (text: string) => Promise<boolean>;
  onDelete: (id: string) => void;
}

export function HighlightSection({
  highlights,
  onAdd,
  onDelete,
}: HighlightSectionProps) {
  const [draft, setDraft] = useState("");

  async function submit() {
    if (!draft.trim()) return;
    // Only clear the input once the highlight actually saved -- otherwise
    // a failed add silently throws away what the user typed.
    const ok = await onAdd(draft);
    if (ok) setDraft("");
  }

  return (
    <div>
      {highlights.length > 0 && (
        <ul>
          {highlights.map((h) => (
            <li
              key={h.id}
              className="group flex items-start gap-3 py-2 border-b border-border"
            >
              <StarIcon className="shrink-0 mt-0.5 text-accent" />
              <span className="text-sm flex-1 text-foreground">{h.text}</span>
              <button
                onClick={() => onDelete(h.id)}
                aria-label="Delete highlight"
                className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 text-muted hover:text-accent text-sm transition-opacity"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center gap-3 py-2.5">
        <button
          onClick={submit}
          aria-label="Add highlight"
          className="shrink-0 w-[18px] h-[18px] flex items-center justify-center text-accent hover:bg-accent hover:text-accent-foreground rounded-full transition-colors"
        >
          <PlusIcon width={12} height={12} />
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) submit();
          }}
          placeholder="Note something worth remembering..."
          className="w-full text-sm bg-transparent outline-none placeholder:text-muted text-foreground"
        />
      </div>
    </div>
  );
}
