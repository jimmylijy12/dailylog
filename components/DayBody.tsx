"use client";

import { Todo, Journal, Highlight } from "@/lib/types";
import { JournalCard } from "./JournalCard";
import { TodoSection } from "./TodoSection";
import { HighlightSection } from "./HighlightSection";
import { PlusIcon } from "./icons";

interface DayBodyProps {
  todos: Todo[];
  journals: Journal[];
  highlights: Highlight[];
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

export function DayBody({
  todos,
  journals,
  highlights,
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
}: DayBodyProps) {
  return (
    <>
      <h2 className="text-sm font-semibold text-foreground mb-2">Todos</h2>
      <div className="mb-10">
        <TodoSection
          todos={todos}
          onAdd={onAddTodo}
          onToggle={onToggleTodo}
          onDelete={onDeleteTodo}
          onSetDueDate={onSetTodoDueDate}
        />
      </div>

      <h2 className="text-sm font-semibold text-foreground mb-3">Journals</h2>
      <div className="space-y-4 mb-10">
        {journals.map((journal) => (
          <JournalCard
            key={journal.id}
            journal={journal}
            onTitleChange={(t) => onJournalTitleChange(journal.id, t)}
            onContentChange={(c) => onJournalContentChange(journal.id, c)}
            onAddImage={(f) => onJournalAddImage(journal.id, f)}
            onDeleteImage={(imgId) => onJournalDeleteImage(journal.id, imgId)}
            onDelete={() => onJournalDelete(journal.id)}
          />
        ))}
        <button
          onClick={onAddJournal}
          className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
        >
          <PlusIcon width={12} height={12} />
          Add journal
        </button>
      </div>

      <h2 className="text-sm font-semibold text-foreground mb-2">
        Highlights
      </h2>
      <HighlightSection
        highlights={highlights}
        onAdd={onAddHighlight}
        onDelete={onDeleteHighlight}
      />
    </>
  );
}
