"use client";

import { useMemo, useState } from "react";
import { Todo, Journal, Highlight } from "@/lib/types";
import { journalTitle, shortDate, todayKey } from "@/lib/dates";
import { ChevronLeftIcon, ChevronRightIcon, StarIcon, BookIcon } from "./icons";

interface CalendarViewProps {
  todos: Todo[];
  journals: Journal[];
  highlights: Highlight[];
  onOpenDay: (date: string) => void;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_TODOS_SHOWN = 3;

function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function CalendarView({
  todos,
  journals,
  highlights,
  onOpenDay,
}: CalendarViewProps) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const todosByDay = useMemo(() => {
    const map = new Map<string, Todo[]>();
    for (const t of todos) {
      const list = map.get(t.dayDate);
      if (list) list.push(t);
      else map.set(t.dayDate, [t]);
    }
    return map;
  }, [todos]);

  const journalsByDay = useMemo(() => {
    const map = new Map<string, Journal[]>();
    for (const j of journals) {
      const list = map.get(j.dayDate);
      if (list) list.push(j);
      else map.set(j.dayDate, [j]);
    }
    return map;
  }, [journals]);

  const highlightDays = useMemo(
    () => new Set(highlights.map((h) => h.dayDate)),
    [highlights]
  );

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayKey();

  const cells: (Date | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  return (
    <div className="max-w-6xl mx-auto px-10 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-foreground">Calendar</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="p-1.5 rounded-md text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
          >
            <ChevronLeftIcon />
          </button>
          <span className="text-sm font-medium text-foreground w-36 text-center">
            {cursor.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </span>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="p-1.5 rounded-md text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {WEEKDAY_LABELS.map((w) => (
          <div
            key={w}
            className="text-xs font-semibold text-muted text-center pb-1"
          >
            {w}
          </div>
        ))}

        {cells.map((date, i) => {
          if (!date) return <div key={`blank-${i}`} />;
          const key = toKey(date);
          const dayTodos = todosByDay.get(key) ?? [];
          const dayJournals = journalsByDay.get(key) ?? [];
          const hasHighlight = highlightDays.has(key);
          const isToday = key === today;

          return (
            <button
              key={key}
              onClick={() => onOpenDay(key)}
              className={`min-h-[136px] rounded-lg border p-3 text-left flex flex-col gap-1.5 transition-colors ${
                isToday
                  ? "border-accent bg-accent-soft/40"
                  : "border-border hover:border-accent/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-semibold ${
                    isToday ? "text-accent" : "text-foreground"
                  }`}
                >
                  {date.getDate()}
                </span>
                {hasHighlight && (
                  <StarIcon width={12} height={12} className="text-accent shrink-0" />
                )}
              </div>

              {dayTodos.length > 0 && (
                <div className="space-y-1">
                  {dayTodos.slice(0, MAX_TODOS_SHOWN).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-1.5 text-xs leading-tight"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-[3px] border shrink-0 ${
                          t.done ? "bg-accent border-accent" : "border-muted/50"
                        }`}
                      />
                      <span
                        className={`truncate ${
                          t.done ? "line-through text-muted" : "text-foreground"
                        }`}
                      >
                        {t.text}
                      </span>
                      {t.dueDate && (
                        <span className="text-muted shrink-0">
                          {shortDate(t.dueDate)}
                        </span>
                      )}
                    </div>
                  ))}
                  {dayTodos.length > MAX_TODOS_SHOWN && (
                    <span className="text-[11px] text-muted">
                      +{dayTodos.length - MAX_TODOS_SHOWN} more
                    </span>
                  )}
                </div>
              )}

              <div className="mt-auto flex items-center gap-1.5 text-xs text-muted truncate">
                <BookIcon width={11} height={11} className="shrink-0" />
                <span className="truncate">
                  {dayJournals.length > 0
                    ? journalTitle(dayJournals[0]) +
                      (dayJournals.length > 1
                        ? ` +${dayJournals.length - 1}`
                        : "")
                    : "None"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
