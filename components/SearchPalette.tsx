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

interface Entry {
  id: string;
  section: string;
  icon: React.ReactNode;
  label: string;
  hint?: React.ReactNode;
  onClick: () => void;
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
  selected,
  onClick,
  rowRef,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  rowRef: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={rowRef}
      onClick={onClick}
      onMouseEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition-colors ${
        selected ? "bg-foreground/5" : "hover:bg-foreground/5"
      }`}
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
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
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

  function go(view: View) {
    onNavigate(view);
    onClose();
  }

  const entries: Entry[] = useMemo(() => {
    if (results === null) {
      const list: Entry[] = [];
      for (const item of recent) {
        list.push({
          id: `recent:${item.key}`,
          section: "Recently viewed",
          icon: <CalendarIcon />,
          label: item.label,
          onClick: () => go(item.view),
        });
      }
      list.push(
        {
          id: "nav:today",
          section: "Navigation",
          icon: <CalendarIcon />,
          label: "Go to Today",
          hint: (
            <>
              <Kbd>G</Kbd>
              <span className="text-xs text-muted">then</span>
              <Kbd>T</Kbd>
            </>
          ),
          onClick: () => go({ type: "day", date: todayKey() }),
        },
        {
          id: "nav:upcoming",
          section: "Navigation",
          icon: <CalendarIcon />,
          label: "Go to Upcoming",
          hint: (
            <>
              <Kbd>G</Kbd>
              <span className="text-xs text-muted">then</span>
              <Kbd>U</Kbd>
            </>
          ),
          onClick: () => go({ type: "upcoming" }),
        },
        {
          id: "nav:journals",
          section: "Navigation",
          icon: <BookIcon />,
          label: "Go to Journals",
          hint: (
            <>
              <Kbd>G</Kbd>
              <span className="text-xs text-muted">then</span>
              <Kbd>J</Kbd>
            </>
          ),
          onClick: () => go({ type: "journals" }),
        },
        {
          id: "nav:highlights",
          section: "Navigation",
          icon: <StarIcon width={13} height={13} />,
          label: "Go to Highlights",
          onClick: () => go({ type: "highlights" }),
        },
        {
          id: "nav:calendar",
          section: "Navigation",
          icon: <GridIcon width={14} height={14} />,
          label: "Go to Calendar",
          hint: (
            <>
              <Kbd>G</Kbd>
              <span className="text-xs text-muted">then</span>
              <Kbd>C</Kbd>
            </>
          ),
          onClick: () => go({ type: "calendar" }),
        }
      );
      return list;
    }

    const list: Entry[] = [];
    for (const d of results.days) {
      list.push({
        id: `day:${d.date}`,
        section: "Days",
        icon: <CalendarIcon />,
        label: dayTabLabel(d.date),
        onClick: () => go({ type: "day", date: d.date }),
      });
    }
    for (const j of results.journals) {
      list.push({
        id: `journal:${j.id}`,
        section: "Journals",
        icon: <BookIcon />,
        label: journalTitle(j),
        onClick: () => go({ type: "journal", journalId: j.id }),
      });
    }
    for (const t of results.todos) {
      list.push({
        id: `todo:${t.id}`,
        section: "Todos",
        icon: <CheckIcon width={12} height={12} />,
        label: t.text,
        hint: <span className="text-xs text-muted">{dayTabLabel(t.dayDate)}</span>,
        onClick: () => go({ type: "day", date: t.dayDate }),
      });
    }
    for (const h of results.highlights) {
      list.push({
        id: `highlight:${h.id}`,
        section: "Highlights",
        icon: <StarIcon width={13} height={13} />,
        label: h.text,
        hint: <span className="text-xs text-muted">{dayTabLabel(h.dayDate)}</span>,
        onClick: () => go({ type: "day", date: h.dayDate }),
      });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, recent]);

  const clampedIndex = Math.min(selectedIndex, Math.max(entries.length - 1, 0));

  useEffect(() => {
    const id = entries[clampedIndex]?.id;
    if (id) rowRefs.current[id]?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex, entries]);

  if (!open) return null;

  let lastSection: string | null = null;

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
              if (e.key === "Escape") {
                onClose();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(i + 1, entries.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                entries[clampedIndex]?.onClick();
              }
            }}
            placeholder="Search or type a command..."
            className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted text-foreground"
          />
          <Kbd>⌘K</Kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto pb-2">
          {entries.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted text-center">
              No results for “{query.trim()}”
            </p>
          ) : (
            entries.map((entry, i) => {
              const showSection = entry.section !== lastSection;
              lastSection = entry.section;
              return (
                <div key={entry.id}>
                  {showSection && <SectionLabel>{entry.section}</SectionLabel>}
                  <Row
                    icon={entry.icon}
                    label={entry.label}
                    hint={entry.hint}
                    selected={i === clampedIndex}
                    onClick={entry.onClick}
                    rowRef={(el) => {
                      rowRefs.current[entry.id] = el;
                    }}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
