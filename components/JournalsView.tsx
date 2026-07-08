"use client";

import { useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Journal } from "@/lib/types";
import {
  journalTitle,
  journalPreview,
  journalSearchText,
  formatTimestamp,
} from "@/lib/dates";
import { SearchIcon } from "./icons";

export function JournalGrid({
  journals,
  onOpen,
}: {
  journals: Journal[];
  onOpen: (journalId: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {journals.map((journal) => (
        <button
          key={journal.id}
          onClick={() => onOpen(journal.id)}
          className="text-left bg-background border border-border rounded-xl p-5 hover:border-accent/50 hover:shadow-sm transition-all"
        >
          <h3 className="text-sm font-semibold text-foreground truncate mb-1">
            {journalTitle(journal)}
          </h3>
          <p className="text-sm text-muted line-clamp-3 min-h-[3.75rem]">
            {journalPreview(journal) || "No content yet."}
          </p>
          {journal.images.length > 0 && (
            <div className="flex gap-1.5 mt-3">
              {journal.images.slice(0, 3).map((img) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={img.id}
                  src={img.url}
                  alt=""
                  className="w-10 h-10 rounded-md object-cover border border-border"
                />
              ))}
              {journal.images.length > 3 && (
                <span className="w-10 h-10 rounded-md border border-border flex items-center justify-center text-xs text-muted">
                  +{journal.images.length - 3}
                </span>
              )}
            </div>
          )}
          <p className="text-xs text-muted mt-3">
            Edited {formatTimestamp(journal.updatedAt)}
          </p>
        </button>
      ))}
    </div>
  );
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

interface JournalsViewProps {
  journals: Journal[];
  onOpen: (journalId: string) => void;
}

export function JournalsView({ journals, onOpen }: JournalsViewProps) {
  const { user } = useUser();
  const [search, setSearch] = useState("");

  const name =
    user?.firstName ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress.split("@")[0] ||
    "there";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return journals;
    return journals.filter((j) => journalSearchText(j).includes(q));
  }, [journals, search]);

  return (
    <div className="max-w-3xl mx-auto px-10 py-14">
      <h1 className="text-3xl font-bold text-foreground text-center mb-8">
        {greeting()}, {name}
      </h1>

      <label className="flex items-center gap-3 w-full max-w-xl mx-auto px-4 py-3 rounded-xl border border-border bg-background shadow-sm mb-10 focus-within:border-accent/60 transition-colors">
        <SearchIcon className="shrink-0 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search journals by name or date..."
          className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted text-foreground"
        />
      </label>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted text-center">
          {journals.length === 0
            ? "No journals yet. Create one from a day page or the New journal button."
            : "No journals match your search."}
        </p>
      ) : (
        <JournalGrid journals={filtered} onOpen={onOpen} />
      )}
    </div>
  );
}
