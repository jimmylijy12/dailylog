"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

interface DatePickerPopoverProps {
  value: string | null;
  onChange: (value: string | null) => void;
  align?: "left" | "right";
  trigger: (props: { onClick: () => void; active: boolean }) => React.ReactNode;
}

function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function DatePickerPopover({
  value,
  onChange,
  align = "right",
  trigger,
}: DatePickerPopoverProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() =>
    value ? new Date(`${value}T00:00:00`) : new Date()
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  useEffect(() => {
    if (open) {
      setViewMonth(value ? new Date(`${value}T00:00:00`) : new Date());
    }
  }, [open, value]);

  const today = new Date();
  const todayKeyStr = toKey(today);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  function pick(date: Date) {
    onChange(toKey(date));
    setOpen(false);
  }

  function quick(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    pick(d);
  }

  return (
    <div className="relative inline-block" ref={ref}>
      {trigger({ onClick: () => setOpen((v) => !v), active: open })}
      {open && (
        <div
          className={`absolute z-50 top-full mt-1 w-64 bg-background border border-border rounded-xl shadow-xl p-3 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="flex gap-1 mb-3">
            <button
              onClick={() => quick(0)}
              className="flex-1 text-xs px-2 py-1.5 rounded-md bg-surface hover:bg-accent-soft hover:text-accent text-foreground transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => quick(1)}
              className="flex-1 text-xs px-2 py-1.5 rounded-md bg-surface hover:bg-accent-soft hover:text-accent text-foreground transition-colors"
            >
              Tomorrow
            </button>
            <button
              onClick={() => quick(7)}
              className="flex-1 text-xs px-2 py-1.5 rounded-md bg-surface hover:bg-accent-soft hover:text-accent text-foreground transition-colors"
            >
              Next week
            </button>
          </div>

          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="p-1 rounded text-muted hover:text-foreground hover:bg-surface transition-colors"
            >
              <ChevronLeftIcon />
            </button>
            <span className="text-sm font-medium text-foreground">
              {viewMonth.toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="p-1 rounded text-muted hover:text-foreground hover:bg-surface transition-colors"
            >
              <ChevronRightIcon />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAY_LABELS.map((d, i) => (
              <span key={i} className="text-[11px] text-muted">
                {d}
              </span>
            ))}
            {cells.map((date, i) => {
              if (!date) return <span key={i} />;
              const key = toKey(date);
              const isToday = key === todayKeyStr;
              const isSelected = key === value;
              return (
                <button
                  key={i}
                  onClick={() => pick(date)}
                  className={`w-7 h-7 mx-auto rounded-full text-xs flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : isToday
                      ? "text-accent font-semibold hover:bg-accent-soft"
                      : "text-foreground hover:bg-surface"
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {value && (
            <button
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className="mt-3 w-full text-xs text-muted hover:text-accent transition-colors py-1 border-t border-border pt-2"
            >
              Remove due date
            </button>
          )}
        </div>
      )}
    </div>
  );
}
