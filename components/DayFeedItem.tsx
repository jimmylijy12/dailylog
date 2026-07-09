"use client";

import { Todo, Journal, Highlight } from "@/lib/types";
import { dayTabLabel } from "@/lib/dates";
import { DayBody } from "./DayBody";

interface DayFeedItemProps {
  date: string;
  todos: Todo[];
  journals: Journal[];
  highlights: Highlight[];
  onOpenDay: () => void;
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

export function DayFeedItem({
  date,
  todos,
  journals,
  highlights,
  onOpenDay,
  ...handlers
}: DayFeedItemProps) {
  const isEmpty =
    todos.length === 0 && journals.length === 0 && highlights.length === 0;

  return (
    <div className="py-10 border-b border-border last:border-b-0">
      <button
        onClick={onOpenDay}
        className="text-xl font-bold text-foreground mb-6 hover:text-accent transition-colors text-left"
      >
        {dayTabLabel(date)}
      </button>

      {isEmpty ? (
        <p className="text-sm text-muted">No entries for this day yet.</p>
      ) : (
        <DayBody
          todos={todos}
          journals={journals}
          highlights={highlights}
          {...handlers}
        />
      )}
    </div>
  );
}
