export interface Todo {
  id: string;
  dayDate: string; // YYYY-MM-DD (the day page it belongs to)
  text: string;
  done: boolean;
  dueDate: string | null; // YYYY-MM-DD
}

export interface JournalImage {
  id: string;
  storagePath: string;
  url: string;
}

export interface Journal {
  id: string;
  dayDate: string; // YYYY-MM-DD
  title: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  images: JournalImage[];
}

export interface Highlight {
  id: string;
  dayDate: string; // YYYY-MM-DD
  text: string;
  createdAt: string;
}

export interface DayTab {
  date: string;
  label: string;
}

export type View =
  | { type: "day"; date: string }
  | { type: "upcoming" }
  | { type: "journals" }
  | { type: "journal"; journalId: string }
  | { type: "highlights" }
  | { type: "days" }
  | { type: "calendar" };
