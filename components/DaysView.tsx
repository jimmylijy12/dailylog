"use client";

import { useEffect, useRef, useState } from "react";
import { DayTab, Todo, Journal, Highlight } from "@/lib/types";
import { DayFeedItem } from "./DayFeedItem";

type ViewMode = "cards" | "feed";

const MODE_KEY = "journal-app-days-view-mode";
const PAGE_SIZE = 8;

interface DaysViewProps {
  days: DayTab[];
  todos: Todo[];
  journals: Journal[];
  highlights: Highlight[];
  onOpen: (date: string) => void;
  onAddJournal: (date: string) => void;
  onJournalTitleChange: (id: string, title: string) => void;
  onJournalContentChange: (id: string, content: string) => void;
  onJournalAddImage: (id: string, file: File) => Promise<boolean>;
  onJournalDeleteImage: (id: string, imageId: string) => void;
  onJournalDelete: (id: string) => void;
  onAddTodo: (date: string, text: string) => Promise<boolean>;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSetTodoDueDate: (id: string, dueDate: string | null) => void;
  onAddHighlight: (date: string, text: string) => Promise<boolean>;
  onDeleteHighlight: (id: string) => void;
}

export function DaysView({
  days,
  todos,
  journals,
  highlights,
  onOpen,
  onAddJournal,
  onJournalTitleChange,
  onJournalContentChange,
  onJournalAddImage,
  onJournalDeleteImage,
  onJournalDelete,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onSetTodoDueDate,
  onAddHighlight,
  onDeleteHighlight,
}: DaysViewProps) {
  const [mode, setModeState] = useState<ViewMode>("cards");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(MODE_KEY) as ViewMode | null;
    if (stored === "cards" || stored === "feed") setModeState(stored);
  }, []);

  function setMode(next: ViewMode) {
    setModeState(next);
    window.localStorage.setItem(MODE_KEY, next);
    setVisibleCount(PAGE_SIZE);
  }

  useEffect(() => {
    if (mode !== "feed") return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, days.length));
        }
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode, days.length]);

  const visibleDays = days.slice(0, visibleCount);

  return (
    <div className="max-w-3xl mx-auto px-10 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-foreground">My Days</h1>
        <div className="flex items-center gap-1 bg-surface rounded-lg p-1">
          <button
            onClick={() => setMode("cards")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === "cards"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted"
            }`}
          >
            Cards
          </button>
          <button
            onClick={() => setMode("feed")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === "feed"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted"
            }`}
          >
            Full view
          </button>
        </div>
      </div>

      {days.length === 0 ? (
        <p className="text-sm text-muted">No days yet.</p>
      ) : mode === "cards" ? (
        <div className="grid grid-cols-2 gap-3">
          {days.map((day) => (
            <button
              key={day.date}
              onClick={() => onOpen(day.date)}
              className="text-left bg-background border border-border rounded-xl px-5 py-4 hover:border-accent/50 hover:shadow-sm transition-all"
            >
              <span className="text-sm font-semibold text-foreground">
                {day.label}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div>
          {visibleDays.map((day) => (
            <DayFeedItem
              key={day.date}
              date={day.date}
              todos={todos.filter((t) => t.dayDate === day.date)}
              journals={journals.filter((j) => j.dayDate === day.date)}
              highlights={highlights.filter((h) => h.dayDate === day.date)}
              onOpenDay={() => onOpen(day.date)}
              onAddJournal={() => onAddJournal(day.date)}
              onJournalTitleChange={onJournalTitleChange}
              onJournalContentChange={onJournalContentChange}
              onJournalAddImage={onJournalAddImage}
              onJournalDeleteImage={onJournalDeleteImage}
              onJournalDelete={onJournalDelete}
              onAddTodo={(text) => onAddTodo(day.date, text)}
              onToggleTodo={onToggleTodo}
              onDeleteTodo={onDeleteTodo}
              onSetTodoDueDate={onSetTodoDueDate}
              onAddHighlight={(text) => onAddHighlight(day.date, text)}
              onDeleteHighlight={onDeleteHighlight}
            />
          ))}
          {visibleCount < days.length && (
            <div
              ref={sentinelRef}
              className="py-6 text-center text-xs text-muted"
            >
              Loading more days…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
