"use client";

import { Todo } from "@/lib/types";
import { dueDateLabel, dayTabLabel } from "@/lib/dates";
import { TodoRow } from "./TodoSection";

interface UpcomingViewProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSetDueDate: (id: string, dueDate: string | null) => void;
  onOpenDay: (date: string) => void;
}

export function UpcomingView({
  todos,
  onToggle,
  onDelete,
  onSetDueDate,
  onOpenDay,
}: UpcomingViewProps) {
  const groups: { dueDate: string; todos: Todo[] }[] = [];
  for (const todo of todos) {
    const last = groups[groups.length - 1];
    if (last && last.dueDate === todo.dueDate) {
      last.todos.push(todo);
    } else {
      groups.push({ dueDate: todo.dueDate!, todos: [todo] });
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-10 py-10">
      <h1 className="text-2xl font-bold text-foreground mb-8">Upcoming</h1>

      {groups.length === 0 && (
        <p className="text-sm text-muted">
          No upcoming todos. Set a due date on a task and it will show up here.
        </p>
      )}

      {groups.map((group) => (
        <div key={group.dueDate} className="mb-8">
          <h2 className="text-sm font-semibold text-foreground mb-1 pb-2 border-b border-border">
            {dueDateLabel(group.dueDate)}
          </h2>
          <ul>
            {group.todos.map((todo) => (
              <TodoRow
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onSetDueDate={onSetDueDate}
                showDayLink={dayTabLabel(todo.dayDate)}
                onDayClick={() => onOpenDay(todo.dayDate)}
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
