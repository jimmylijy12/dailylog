import { Journal } from "./types";
import { getStoredTimezone } from "./timezone";

function dateKeyInTz(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** The current calendar date, in the user's chosen timezone. */
export function todayKey(): string {
  return dateKeyInTz(new Date(), getStoredTimezone());
}

function parseKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Shift a YYYY-MM-DD key by N calendar days. Pure calendar math, no timezone involved. */
export function shiftKey(dateKey: string, deltaDays: number): string {
  const date = parseKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return formatKey(date);
}

/** "14 Feb, Tuesday", year deliberately hidden (searchable via daySearchText). */
export function dateDayLabel(dateKey: string): string {
  const date = parseKey(dateKey);
  const dayMonth = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
  const weekday = date.toLocaleDateString(undefined, { weekday: "long" });
  return `${dayMonth}, ${weekday}`;
}

/** Sidebar/day-page label: "Today" for today, else "14 Feb, Tuesday". */
export function dayTabLabel(dateKey: string): string {
  const today = todayKey();
  if (dateKey === today) return "Today";
  if (dateKey === shiftKey(today, -1)) return "Yesterday";
  return dateDayLabel(dateKey);
}

/** Due-date label: Today / Tomorrow / "14 Feb, Tuesday". */
export function dueDateLabel(dateKey: string): string {
  const today = todayKey();
  if (dateKey === today) return "Today";
  if (dateKey === shiftKey(today, 1)) return "Tomorrow";
  return dateDayLabel(dateKey);
}

/** All the text a day can be found by: label, full date with year, ISO. */
export function daySearchText(dateKey: string): string {
  const date = parseKey(dateKey);
  const full = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
  const short = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${dayTabLabel(dateKey)} ${full} ${short} ${dateKey}`.toLowerCase();
}

export function shortDate(dateKey: string): string {
  return parseKey(dateKey).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    timeZone: getStoredTimezone(),
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function journalTitle(journal: Journal): string {
  return journal.title?.trim() || formatTimestamp(journal.createdAt);
}

export function journalPreview(journal: Journal): string {
  const firstLine = journal.content
    .split("\n")
    .find((l) => l.trim().length > 0);
  return firstLine ?? "";
}

/** All the text a journal can be found by: title + its dates (incl. year). */
export function journalSearchText(journal: Journal): string {
  return `${journalTitle(journal)} ${journal.content} ${daySearchText(
    journal.dayDate
  )} ${formatTimestamp(journal.createdAt)}`.toLowerCase();
}
