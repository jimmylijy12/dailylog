"use client";

import { Todo, Journal, Highlight } from "@/lib/types";
import { dayTabLabel, todayKey } from "@/lib/dates";
import { DayBody } from "./DayBody";
import { PlusIcon, FlameIcon } from "./icons";

interface DayPageProps {
  date: string;
  todos: Todo[];
  journals: Journal[];
  highlights: Highlight[];
  streak?: number;
  onAddJournal: () => void;
  onJournalTitleChange: (id: string, title: string) => void;
  onJournalContentChange: (id: string, content: string) => void;
  onJournalAddImage: (id: string, file: File) => Promise<boolean>;
  onJournalDeleteImage: (id: string, imageId: string) => void;
  onJournalDelete: (id: string) => void;
  onAddTodo: (text: string) => Promise<boolean>;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSetTodoDueDate: (id: string, dueDate: string | null) => void;
  onAddHighlight: (text: string) => Promise<boolean>;
  onDeleteHighlight: (id: string) => void;
}

export function DayPage({ date, todos, journals, highlights, streak, ...handlers }: DayPageProps) {
  const isEmpty =
    todos.length === 0 && journals.length === 0 && highlights.length === 0;
  const showStreak = date === todayKey() && !!streak && streak > 0;

  if (isEmpty) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center gap-3 px-10 pt-10">
          <h1 className="text-2xl font-bold text-foreground">
            {dayTabLabel(date)}
          </h1>
          {showStreak && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent bg-accent-soft px-2 py-1 rounded-full">
              <FlameIcon />
              {streak} day{streak === 1 ? "" : "s"} streak
            </span>
          )}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 pb-24">
          <p className="text-base font-semibold text-foreground">
            Capture your day
          </p>
          <p className="text-sm text-muted max-w-xs text-center">
            Start a journal or jot down a task.
          </p>
          <button
            onClick={handlers.onAddJournal}
            className="mt-2 flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <PlusIcon width={12} height={12} />
            Add journal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-10 py-10">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-2xl font-bold text-foreground">
          {dayTabLabel(date)}
        </h1>
        {showStreak && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent bg-accent-soft px-2 py-1 rounded-full">
            <FlameIcon />
            {streak} day{streak === 1 ? "" : "s"} streak
          </span>
        )}
      </div>
      <DayBody todos={todos} journals={journals} highlights={highlights} {...handlers} />
    </div>
  );
}
