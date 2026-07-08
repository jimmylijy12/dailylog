"use client";

import { Highlight } from "@/lib/types";
import { dayTabLabel } from "@/lib/dates";
import { StarIcon } from "./icons";

interface HighlightsViewProps {
  highlights: Highlight[];
  onDelete: (id: string) => void;
}

export function HighlightsView({ highlights, onDelete }: HighlightsViewProps) {
  const groups: { dayDate: string; items: Highlight[] }[] = [];
  for (const h of highlights) {
    const last = groups[groups.length - 1];
    if (last && last.dayDate === h.dayDate) {
      last.items.push(h);
    } else {
      groups.push({ dayDate: h.dayDate, items: [h] });
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-10 py-10">
      <h1 className="text-2xl font-bold text-foreground mb-8">Highlights</h1>

      {groups.length === 0 && (
        <p className="text-sm text-muted">
          Nothing here yet. Jot down key things, ideas, or things you've
          learnt from a day page, and they'll show up here.
        </p>
      )}

      {groups.map((group) => (
        <div key={group.dayDate} className="mb-8">
          <h2 className="text-sm font-semibold text-foreground mb-1 pb-2 border-b border-border">
            {dayTabLabel(group.dayDate)}
          </h2>
          <ul>
            {group.items.map((h) => (
              <li
                key={h.id}
                className="group flex items-start gap-3 py-2 border-b border-border"
              >
                <StarIcon className="shrink-0 mt-0.5 text-accent" />
                <span className="text-sm flex-1 text-foreground">
                  {h.text}
                </span>
                <button
                  onClick={() => onDelete(h.id)}
                  aria-label="Delete highlight"
                  className="opacity-0 group-hover:opacity-100 text-muted hover:text-accent text-sm transition-opacity"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
