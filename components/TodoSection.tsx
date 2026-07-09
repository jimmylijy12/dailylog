"use client";

import { useState } from "react";
import { Todo } from "@/lib/types";
import { shortDate, todayKey } from "@/lib/dates";
import { CheckIcon, PlusIcon, CalendarIcon } from "./icons";
import { DatePickerPopover } from "./DatePickerPopover";

interface TodoRowProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSetDueDate: (id: string, dueDate: string | null) => void;
  showDayLink?: string;
  onDayClick?: () => void;
}

export function TodoRow({
  todo,
  onToggle,
  onDelete,
  onSetDueDate,
  showDayLink,
  onDayClick,
}: TodoRowProps) {
  const overdue =
    todo.dueDate !== null && !todo.done && todo.dueDate < todayKey();

  return (
    <li className="group relative flex items-center gap-3 py-2 border-b border-border">
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.done ? "Mark as not done" : "Mark as done"}
        className={`shrink-0 w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center transition-colors ${
          todo.done
            ? "bg-accent border-accent text-accent-foreground"
            : "border-muted/60 hover:border-accent text-transparent"
        }`}
      >
        <CheckIcon />
      </button>

      <span
        onClick={() => onToggle(todo.id)}
        className={`text-sm flex-1 cursor-pointer ${
          todo.done ? "line-through text-muted" : "text-foreground"
        }`}
      >
        {todo.text}
      </span>

      {showDayLink && (
        <button
          onClick={onDayClick}
          className="text-xs text-muted hover:text-accent transition-colors"
        >
          {showDayLink}
        </button>
      )}

      <DatePickerPopover
        value={todo.dueDate}
        onChange={(dueDate) => onSetDueDate(todo.id, dueDate)}
        trigger={({ onClick, active }) => (
          <button
            onClick={onClick}
            aria-label="Set due date"
            className={`flex items-center gap-1 text-xs transition-colors ${
              todo.dueDate
                ? overdue
                  ? "text-accent"
                  : "text-muted hover:text-accent"
                : active
                ? "text-accent"
                : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 text-muted hover:text-accent"
            }`}
          >
            <CalendarIcon />
            {todo.dueDate ? shortDate(todo.dueDate) : "Due"}
          </button>
        )}
      />

      <button
        onClick={() => onDelete(todo.id)}
        aria-label="Delete todo"
        className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 text-muted hover:text-accent text-sm transition-opacity"
      >
        ×
      </button>
    </li>
  );
}

interface TodoSectionProps {
  todos: Todo[];
  onAdd: (text: string) => Promise<boolean>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSetDueDate: (id: string, dueDate: string | null) => void;
}

export function TodoSection({
  todos,
  onAdd,
  onToggle,
  onDelete,
  onSetDueDate,
}: TodoSectionProps) {
  const [draft, setDraft] = useState("");

  async function submit() {
    if (!draft.trim()) return;
    // Only clear the input once the todo actually saved -- otherwise a
    // failed add silently throws away what the user typed.
    const ok = await onAdd(draft);
    if (ok) setDraft("");
  }

  return (
    <div>
      <ul>
        {todos.map((todo) => (
          <TodoRow
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onSetDueDate={onSetDueDate}
          />
        ))}
      </ul>

      <div className="flex items-center gap-3 py-2.5">
        <button
          onClick={submit}
          aria-label="Add todo"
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
          placeholder="Add a task..."
          className="w-full text-sm bg-transparent outline-none placeholder:text-muted text-foreground"
        />
      </div>
    </div>
  );
}
