"use client";

import { useEffect, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { DayTab, View } from "@/lib/types";
import { useSubscription } from "@/lib/useSubscription";
import { Tooltip } from "./Tooltip";
import { PlanBadge } from "./PlanBadge";
import {
  PlusIcon,
  SearchIcon,
  CalendarIcon,
  BookIcon,
  StarIcon,
  ChevronDownIcon,
  PanelIcon,
  FeedbackIcon,
  FlameIcon,
  GridIcon,
} from "./icons";

interface SidebarProps {
  view: View;
  onNavigate: (view: View) => void;
  days: DayTab[];
  upcomingCount: number;
  journalCount: number;
  streak: number;
  onNewJournal: () => void;
  onOpenSearch: () => void;
  onToggle: () => void;
  onOpenFeedback: () => void;
  onOpenBilling: () => void;
}

const DAYS_COLLAPSED_KEY = "journal-app-days-collapsed";

function navItemClass(active: boolean): string {
  return `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] transition-colors ${
    active
      ? "bg-nav-active text-nav-active-foreground"
      : "text-foreground/80 hover:bg-foreground/8 hover:text-foreground"
  }`;
}

export function Sidebar({
  view,
  onNavigate,
  days,
  upcomingCount,
  journalCount,
  streak,
  onNewJournal,
  onOpenSearch,
  onToggle,
  onOpenFeedback,
  onOpenBilling,
}: SidebarProps) {
  const [daysCollapsed, setDaysCollapsed] = useState(false);
  const { isPro } = useSubscription();

  useEffect(() => {
    setDaysCollapsed(
      window.localStorage.getItem(DAYS_COLLAPSED_KEY) === "true"
    );
  }, []);

  function toggleDaysCollapsed() {
    setDaysCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(DAYS_COLLAPSED_KEY, String(next));
      return next;
    });
  }

  return (
    <aside className="w-72 shrink-0 h-full flex flex-col bg-background relative">
      <div className="flex items-center gap-2.5 px-4 h-16 shrink-0">
        <UserButton />
        <span className="text-[15px] font-semibold text-foreground">
          DailyLog
        </span>
        <PlanBadge isPro={isPro} />
      </div>

      <Tooltip label="Close sidebar" keys={["M"]}>
        <button
          onClick={onToggle}
          aria-label="Toggle sidebar"
          className="absolute top-4 right-3 p-1.5 rounded-md text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
        >
          <PanelIcon />
        </button>
      </Tooltip>

      {!isPro && (
        <div className="px-4 pb-2 -mt-1 shrink-0">
          <button
            onClick={onOpenBilling}
            className="w-full px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 hover:opacity-90 transition-opacity"
          >
            Upgrade now
          </button>
        </div>
      )}

      {streak > 0 && (
        <div className={`px-4 pb-2 shrink-0 ${isPro ? "-mt-1" : ""}`}>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent bg-accent-soft px-2 py-1 rounded-full">
            <FlameIcon />
            {streak} day{streak === 1 ? "" : "s"} streak
          </span>
        </div>
      )}

      <div className="px-2.5 shrink-0">
        <Tooltip label="New journal" keys={["Q"]}>
          <button
            onClick={onNewJournal}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium text-accent hover:bg-foreground/8 transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
              <PlusIcon width={13} height={13} />
            </span>
            New journal
          </button>
        </Tooltip>

        <Tooltip label="Search" keys={["⌘K"]}>
          <button onClick={onOpenSearch} className={navItemClass(false)}>
            <SearchIcon className="shrink-0 text-muted" />
            <span className="flex-1 text-left">Search</span>
          </button>
        </Tooltip>

        <Tooltip label="Go to Upcoming" keys={["G", "U"]}>
          <button
            onClick={() => onNavigate({ type: "upcoming" })}
            className={navItemClass(view.type === "upcoming")}
          >
            <CalendarIcon className="shrink-0" />
            <span className="flex-1 text-left">Upcoming</span>
            {upcomingCount > 0 && (
              <span
                className={`text-xs ${
                  view.type === "upcoming"
                    ? "text-nav-active-foreground/70"
                    : "text-muted"
                }`}
              >
                {upcomingCount}
              </span>
            )}
          </button>
        </Tooltip>

        <Tooltip label="Go to Journals" keys={["G", "J"]}>
          <button
            onClick={() => onNavigate({ type: "journals" })}
            className={navItemClass(
              view.type === "journals" || view.type === "journal"
            )}
          >
            <BookIcon className="shrink-0" />
            <span className="flex-1 text-left">Journals</span>
            {journalCount > 0 && (
              <span
                className={`text-xs ${
                  view.type === "journals" || view.type === "journal"
                    ? "text-nav-active-foreground/70"
                    : "text-muted"
                }`}
              >
                {journalCount}
              </span>
            )}
          </button>
        </Tooltip>

        <Tooltip label="Go to Highlights" keys={["G", "H"]}>
          <button
            onClick={() => onNavigate({ type: "highlights" })}
            className={navItemClass(view.type === "highlights")}
          >
            <StarIcon className="shrink-0" />
            <span className="flex-1 text-left">Highlights</span>
          </button>
        </Tooltip>

        <Tooltip label="Go to Calendar" keys={["G", "C"]}>
          <button
            onClick={() => onNavigate({ type: "calendar" })}
            className={navItemClass(view.type === "calendar")}
          >
            <GridIcon className="shrink-0" />
            <span className="flex-1 text-left">Calendar</span>
          </button>
        </Tooltip>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-4">
        <div className="flex items-center">
          <Tooltip label="Go to My Days">
            <button
              onClick={() => onNavigate({ type: "days" })}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                view.type === "days"
                  ? "text-accent"
                  : "text-foreground/70 hover:text-foreground"
              }`}
            >
              My Days
            </button>
          </Tooltip>
          <Tooltip label="Toggle list of My Days">
            <button
              onClick={toggleDaysCollapsed}
              aria-label={daysCollapsed ? "Expand My Days" : "Collapse My Days"}
              className="p-1.5 rounded-md text-muted hover:bg-foreground/8 hover:text-foreground transition-colors mr-1"
            >
              <ChevronDownIcon
                className={`transition-transform ${
                  daysCollapsed ? "-rotate-90" : ""
                }`}
              />
            </button>
          </Tooltip>
        </div>

        {!daysCollapsed &&
          days.map((day) => (
            <Tooltip
              key={day.date}
              label={day.date === days[0]?.date ? "Go to Today" : day.label}
              keys={day.date === days[0]?.date ? ["G", "T"] : undefined}
            >
              <button
                onClick={() => onNavigate({ type: "day", date: day.date })}
                className={navItemClass(
                  view.type === "day" && view.date === day.date
                )}
              >
                <span className="flex-1 text-left truncate">
                  {day.label}
                </span>
              </button>
            </Tooltip>
          ))}
      </nav>

      <div className="px-2.5 pb-3 shrink-0">
        <Tooltip label="Give feedback">
          <button
            onClick={onOpenFeedback}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
          >
            <FeedbackIcon className="shrink-0" />
            <span className="flex-1 text-left">Give feedback</span>
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}
