"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Todo, Journal, Highlight, DayTab, View } from "@/lib/types";
import {
  daySearchText,
  journalSearchText,
  journalTitle,
  dayTabLabel,
  todayKey,
} from "@/lib/dates";
import {
  SearchIcon,
  CalendarIcon,
  BookIcon,
  CheckIcon,
  StarIcon,
  GridIcon,
} from "./icons";

export interface RecentItem {
  key: string;
  label: string;
  view: View;
}

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  journals: Journal[];
  todos: Todo[];
  highlights: Highlight[];
  days: DayTab[];
  recent: RecentItem[];
  onNavigate: (view: View) => void;
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="px-1.5 py-0.5 rounded border border-border bg-background text-[11px] text-muted font-sans">
      {children}
    </kbd>
  );
}

function Row({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-foreground/5 transition-colors"
    >
      <span className="text-muted">{icon}</span>
      <span className="flex-1 text-left truncate">{label}</span>
      {hint && <span className="flex items-center gap-1">{hint}</span>}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 pt-3 pb-1 text-xs font-medium text-muted border-t border-border first:border-t-0">
      {children}
    </div>
  );
}

export function SearchPalette({
  open,
  onClose,
  journals,
  todos,
  highlights,
  days,
  recent,
  onNavigate,
}: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      days: days.filter((d) => daySearchText(d.date).includes(q)).slice(0, 5),
      journals: journals
        .filter((j) => journalSearchText(j).includes(q))
        .slice(0, 5),
      todos: todos
        .filter((t) => t.text.toLowerCase().includes(q))
        .slice(0, 5),
      highlights: highlights
        .filter((h) => h.text.toLowerCase().includes(q))
        .slice(0, 5),
    };
  }, [query, days, journals, todos, highlights]);

  if (!open) return null;

  function go(view: View) {
    onNavigate(view);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-start justify-center pt-[18vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-surface rounded-xl shadow-2xl border border-border overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <SearchIcon className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            placeholder="Search or type a command..."
            className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted text-foreground"
          />
          <Kbd>⌘K</Kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto pb-2">
          {results === null ? (
            <>
              {recent.length > 0 && (
                <>
                  <SectionLabel>Recently viewed</SectionLabel>
                  {recent.map((item) => (
                    <Row
                      key={item.key}
                      icon={<CalendarIcon />}
                      label={item.label}
                      onClick={() => go(item.view)}
                    />
                  ))}
                </>
              )}
              <SectionLabel>Navigation</SectionLabel>
              <Row
                icon={<CalendarIcon />}
                label="Go to Today"
                hint={
                  <>
                    <Kbd>G</Kbd>
                    <span className="text-xs text-muted">then</span>
                    <Kbd>T</Kbd>
                  </>
                }
                onClick={() => go({ type: "day", date: todayKey() })}
              />
              <Row
                icon={<CalendarIcon />}
                label="Go to Upcoming"
                hint={
                  <>
                    <Kbd>G</Kbd>
                    <span className="text-xs text-muted">then</span>
                    <Kbd>U</Kbd>
                  </>
                }
                onClick={() => go({ type: "upcoming" })}
              />
              <Row
                icon={<BookIcon />}
                label="Go to Journals"
                hint={
                  <>
                    <Kbd>G</Kbd>
                    <span className="text-xs text-muted">then</span>
                    <Kbd>J</Kbd>
                  </>
                }
                onClick={() => go({ type: "journals" })}
              />
              <Row
                icon={<StarIcon width={13} height={13} />}
                label="Go to Highlights"
                onClick={() => go({ type: "highlights" })}
              />
              <Row
                icon={<GridIcon width={14} height={14} />}
                label="Go to Calendar"
                hint={
                  <>
                    <Kbd>G</Kbd>
                    <span className="text-xs text-muted">then</span>
                    <Kbd>C</Kbd>
                  </>
                }
                onClick={() => go({ type: "calendar" })}
              />
            </>
          ) : (
            <>
              {results.days.length > 0 && (
                <>
                  <SectionLabel>Days</SectionLabel>
                  {results.days.map((d) => (
                    <Row
                      key={d.date}
                      icon={<CalendarIcon />}
                      label={dayTabLabel(d.date)}
                      onClick={() => go({ type: "day", date: d.date })}
                    />
                  ))}
                </>
              )}
              {results.journals.length > 0 && (
                <>
                  <SectionLabel>Journals</SectionLabel>
                  {results.journals.map((j) => (
                    <Row
                      key={j.id}
                      icon={<BookIcon />}
                      label={journalTitle(j)}
                      onClick={() => go({ type: "journal", journalId: j.id })}
                    />
                  ))}
                </>
              )}
              {results.todos.length > 0 && (
                <>
                  <SectionLabel>Todos</SectionLabel>
                  {results.todos.map((t) => (
                    <Row
                      key={t.id}
                      icon={<CheckIcon width={12} height={12} />}
                      label={t.text}
                      hint={
                        <span className="text-xs text-muted">
                          {dayTabLabel(t.dayDate)}
                        </span>
                      }
                      onClick={() => go({ type: "day", date: t.dayDate })}
                    />
                  ))}
                </>
              )}
              {results.highlights.length > 0 && (
                <>
                  <SectionLabel>Highlights</SectionLabel>
                  {results.highlights.map((h) => (
                    <Row
                      key={h.id}
                      icon={<StarIcon width={13} height={13} />}
                      label={h.text}
                      hint={
                        <span className="text-xs text-muted">
                          {dayTabLabel(h.dayDate)}
                        </span>
                      }
                      onClick={() => go({ type: "day", date: h.dayDate })}
                    />
                  ))}
                </>
              )}
              {results.days.length === 0 &&
                results.journals.length === 0 &&
                results.todos.length === 0 &&
                results.highlights.length === 0 && (
                  <p className="px-4 py-6 text-sm text-muted text-center">
                    No results for “{query.trim()}”
                  </p>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
