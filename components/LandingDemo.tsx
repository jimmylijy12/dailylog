"use client";

import {
  PlusIcon,
  SearchIcon,
  CalendarIcon,
  BookIcon,
  CheckIcon,
  StarIcon,
  GridIcon,
} from "./icons";

const sampleTodos = [
  { text: "Book flights for the trip", done: true },
  { text: "Draft the quarterly review", done: false },
  { text: "Call mom back", done: false },
  { text: "Water the plants", done: true },
  { text: "Reply to Sam about the offsite", done: false },
];

const sampleHighlights = [
  "Ship fast, but write it down. Future me will thank present me.",
  "The best ideas showed up on the walk, not at the desk.",
  "Ask for the thing directly. Everyone's too busy to guess.",
];

const sampleJournalImages = ["#f4c9a8", "#a8c8f4", "#b8e0c4"];

const navItems = [
  { icon: <SearchIcon width={13} height={13} />, label: "Search" },
  { icon: <CalendarIcon width={13} height={13} />, label: "Upcoming" },
  { icon: <BookIcon width={13} height={13} />, label: "Journals" },
  { icon: <StarIcon width={13} height={13} />, label: "Highlights" },
  { icon: <GridIcon width={13} height={13} />, label: "Calendar" },
];

export function LandingDemo() {
  return (
    <div className="w-full max-w-4xl mx-auto rounded-2xl border border-border bg-background shadow-2xl overflow-hidden">
      <div className="h-10 flex items-center gap-2 px-4 border-b border-border bg-surface shrink-0">
        <span className="w-3 h-3 rounded-full bg-[#ec6a5e]" />
        <span className="w-3 h-3 rounded-full bg-[#f4bf4f]" />
        <span className="w-3 h-3 rounded-full bg-[#61c454]" />
        <span className="ml-3 text-xs text-muted">dailylog.app</span>
      </div>

      <div className="flex h-[440px]">
        <aside className="w-48 shrink-0 border-r border-border bg-background hidden sm:flex flex-col py-3 px-2">
          <div className="flex items-center gap-2 px-2 py-2 mb-2">
            <span className="w-5 h-5 rounded-md bg-accent text-accent-foreground flex items-center justify-center">
              <BookIcon width={11} height={11} />
            </span>
            <span className="text-xs font-semibold text-foreground">
              DailyLog
            </span>
          </div>

          <div className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium text-accent mb-1">
            <PlusIcon width={11} height={11} />
            New journal
          </div>

          {navItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-muted"
            >
              {item.icon}
              {item.label}
            </div>
          ))}

          <div className="mt-3 px-2 text-[10px] font-semibold text-foreground/60">
            My Days
          </div>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-accent bg-accent-soft mt-1">
            Today
          </div>
        </aside>

        <div className="flex-1 overflow-y-auto px-6 py-6 bg-surface">
          <h2 className="text-lg font-bold text-foreground mb-4">Today</h2>

          <h3 className="text-xs font-semibold text-foreground mb-2">
            Todos
          </h3>
          <ul className="mb-6">
            {sampleTodos.map((t) => (
              <li
                key={t.text}
                className="flex items-center gap-2.5 py-1.5 border-b border-border"
              >
                <span
                  className={`w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                    t.done ? "bg-accent border-accent" : "border-muted/50"
                  }`}
                >
                  {t.done && (
                    <CheckIcon width={8} height={8} className="text-accent-foreground" />
                  )}
                </span>
                <span
                  className={`text-xs ${
                    t.done ? "line-through text-muted" : "text-foreground"
                  }`}
                >
                  {t.text}
                </span>
              </li>
            ))}
          </ul>

          <h3 className="text-xs font-semibold text-foreground mb-2">
            Journals
          </h3>
          <div className="rounded-lg border border-border p-4 mb-6">
            <p className="text-[11px] text-muted mb-1">9:42 PM</p>
            <p className="text-sm font-semibold text-foreground mb-1">
              A good, ordinary day
            </p>
            <p className="text-xs text-muted leading-relaxed mb-3">
              Woke up early, took the long way to work. Finished the thing
              I&apos;d been putting off for a week and felt lighter after.
              Dinner with an old friend, the kind of conversation that
              reminds you who you are. Walked home instead of taking the
              train, the evening was too nice to rush. Ended the night
              rereading an old journal entry from a year ago and noticing how
              much has quietly changed since then.
            </p>
            <div className="flex gap-1.5">
              {sampleJournalImages.map((color) => (
                <span
                  key={color}
                  className="w-12 h-12 rounded-md border border-border shrink-0"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <h3 className="text-xs font-semibold text-foreground mb-2">
            Highlights
          </h3>
          <ul>
            {sampleHighlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 py-1.5 border-b border-border"
              >
                <StarIcon
                  width={13}
                  height={13}
                  className="shrink-0 mt-0.5 text-accent"
                />
                <span className="text-xs text-foreground">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
