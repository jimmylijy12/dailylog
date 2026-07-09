"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useSupabaseClient } from "./useSupabaseClient";
import { Todo, Journal, Highlight, DayTab, View } from "./types";
import { todayKey, dayTabLabel, shiftKey } from "./dates";
import { resizeImage } from "./image";
import { DefaultViewPref, DEFAULT_VIEW_STORAGE_KEY } from "./defaultView";
import { useTimezonePref } from "./useTimezonePref";

const BUCKET = "journal-images";

interface JournalRow {
  id: string;
  day_date: string;
  title: string | null;
  content: string;
  created_at: string;
  updated_at: string;
  journal_images: { id: string; storage_path: string }[];
}

function imageUrl(storagePath: string): string {
  return `/api/images/${storagePath}`;
}

function initialView(): View {
  if (typeof window === "undefined") return { type: "day", date: todayKey() };
  const pref = window.localStorage.getItem(
    DEFAULT_VIEW_STORAGE_KEY
  ) as DefaultViewPref | null;
  if (pref === "upcoming") return { type: "upcoming" };
  if (pref === "journals") return { type: "journals" };
  return { type: "day", date: todayKey() };
}

export function useJournalApp() {
  const { userId, isSignedIn } = useAuth();
  const supabase = useSupabaseClient();
  const { timezone } = useTimezonePref();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [journals, setJournals] = useState<Journal[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>(initialView);
  const [syncError, setSyncError] = useState<string | null>(null);
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const syncErrorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    const [todosRes, journalsRes, highlightsRes] = await Promise.all([
      supabase
        .from("todos")
        .select("id, day_date, text, done, due_date")
        .order("created_at", { ascending: true }),
      supabase
        .from("journals")
        .select(
          "id, day_date, title, content, created_at, updated_at, journal_images(id, storage_path)"
        )
        .order("created_at", { ascending: true }),
      supabase
        .from("highlights")
        .select("id, day_date, text, created_at")
        .order("created_at", { ascending: true }),
    ]);

    if (todosRes.error || journalsRes.error || highlightsRes.error) {
      console.error(
        "Failed to load data",
        todosRes.error ?? journalsRes.error ?? highlightsRes.error
      );
      setLoading(false);
      return;
    }

    setTodos(
      (todosRes.data ?? []).map((r) => ({
        id: r.id,
        dayDate: r.day_date,
        text: r.text,
        done: r.done,
        dueDate: r.due_date,
      }))
    );

    setJournals(
      ((journalsRes.data ?? []) as unknown as JournalRow[]).map((r) => ({
        id: r.id,
        dayDate: r.day_date,
        title: r.title,
        content: r.content,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        images: (r.journal_images ?? []).map((img) => ({
          id: img.id,
          storagePath: img.storage_path,
          url: imageUrl(img.storage_path),
        })),
      }))
    );

    setHighlights(
      (highlightsRes.data ?? []).map((r) => ({
        id: r.id,
        dayDate: r.day_date,
        text: r.text,
        createdAt: r.created_at,
      }))
    );

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (isSignedIn) refresh();
  }, [isSignedIn, refresh]);

  // Surfaces a message for a few seconds. Doesn't touch local state by
  // itself -- see reportSyncError below for the variant that also re-syncs
  // from the DB, which most call sites want but journal autosave (still
  // actively being typed into) deliberately doesn't.
  const showSyncError = useCallback((message: string) => {
    setSyncError(message);
    if (syncErrorTimer.current) clearTimeout(syncErrorTimer.current);
    syncErrorTimer.current = setTimeout(() => setSyncError(null), 6000);
  }, []);

  // Surfaces a message and re-syncs from the DB, so a failed optimistic
  // update (todo toggled, journal deleted, etc.) doesn't silently leave the
  // UI showing something that was never actually saved.
  const reportSyncError = useCallback(
    (message: string) => {
      showSyncError(message);
      refresh();
    },
    [refresh, showSyncError]
  );

  function dismissSyncError() {
    if (syncErrorTimer.current) clearTimeout(syncErrorTimer.current);
    setSyncError(null);
  }

  // ---- Todos ----

  async function addTodo(dayDate: string, text: string): Promise<boolean> {
    const trimmed = text.trim();
    if (!trimmed) return false;
    const { data, error } = await supabase
      .from("todos")
      .insert({ day_date: dayDate, text: trimmed })
      .select("id, day_date, text, done, due_date")
      .single();
    if (error || !data) {
      console.error("Failed to add todo", error);
      reportSyncError("Couldn't add that todo -- try again.");
      return false;
    }
    setTodos((prev) => [
      ...prev,
      {
        id: data.id,
        dayDate: data.day_date,
        text: data.text,
        done: data.done,
        dueDate: data.due_date,
      },
    ]);
    return true;
  }

  async function toggleTodo(id: string) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    const done = !todo.done;
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done } : t)));
    const { error } = await supabase.from("todos").update({ done }).eq("id", id);
    if (error) {
      console.error("Failed to update todo", error);
      reportSyncError("Couldn't update that todo -- try again.");
    }
  }

  async function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete todo", error);
      reportSyncError("Couldn't delete that todo -- try again.");
    }
  }

  async function setTodoDueDate(id: string, dueDate: string | null) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, dueDate } : t))
    );
    const { error } = await supabase
      .from("todos")
      .update({ due_date: dueDate })
      .eq("id", id);
    if (error) {
      console.error("Failed to set due date", error);
      reportSyncError("Couldn't set that due date -- try again.");
    }
  }

  // ---- Journals ----

  async function addJournal(dayDate: string): Promise<string | null> {
    const { data, error } = await supabase
      .from("journals")
      .insert({ day_date: dayDate })
      .select("id, day_date, title, content, created_at, updated_at")
      .single();
    if (error || !data) {
      console.error("Failed to add journal", error);
      reportSyncError("Couldn't create a new journal entry -- try again.");
      return null;
    }
    const journal: Journal = {
      id: data.id,
      dayDate: data.day_date,
      title: data.title,
      content: data.content,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      images: [],
    };
    setJournals((prev) => [...prev, journal]);
    return journal.id;
  }

  function scheduleJournalSave(
    id: string,
    field: "content" | "title",
    value: string | null
  ) {
    const updatedAt = new Date().toISOString();
    setJournals((prev) =>
      prev.map((j) =>
        j.id === id ? { ...j, [field]: value, updatedAt } : j
      )
    );
    const key = `${id}:${field}`;
    clearTimeout(saveTimers.current[key]);
    saveTimers.current[key] = setTimeout(async () => {
      const attempt = () =>
        supabase
          .from("journals")
          .update({ [field]: value, updated_at: updatedAt })
          .eq("id", id);
      let { error } = await attempt();
      if (error) {
        // One retry for a transient blip before bothering the user --
        // don't call reportSyncError's refresh() here, it would blow away
        // whatever the user has typed since this save was scheduled.
        ({ error } = await attempt());
      }
      if (error) {
        console.error(`Failed to save journal ${field}`, error);
        showSyncError(
          "Couldn't save your last edit -- check your connection and don't close this tab yet."
        );
      }
    }, 600);
  }

  function setJournalContent(id: string, content: string) {
    scheduleJournalSave(id, "content", content);
  }

  function setJournalTitle(id: string, title: string) {
    scheduleJournalSave(id, "title", title.trim() === "" ? null : title);
  }

  async function deleteJournal(id: string) {
    const journal = journals.find((j) => j.id === id);
    setJournals((prev) => prev.filter((j) => j.id !== id));
    setView((v) =>
      v.type === "journal" && v.journalId === id
        ? { type: "day", date: journal?.dayDate ?? todayKey() }
        : v
    );
    // DB row first, storage cleanup second: if the DB delete fails, the
    // journal_images rows (and their storage paths) are still intact, so
    // nothing goes orphaned. Doing storage first (the old order) meant a
    // failed DB delete left journal_images rows pointing at files that were
    // already gone.
    const { error } = await supabase.from("journals").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete journal", error);
      reportSyncError("Couldn't delete that journal entry -- try again.");
      return;
    }
    if (journal && journal.images.length > 0) {
      await supabase.storage
        .from(BUCKET)
        .remove(journal.images.map((img) => img.storagePath));
    }
  }

  async function addJournalImage(journalId: string, file: File): Promise<boolean> {
    if (!userId) return false;
    let uploadedPath: string | null = null;
    try {
      const blob = await resizeImage(file);
      const path = `${userId}/journals/${journalId}/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: "image/jpeg" });
      if (uploadError) throw uploadError;
      uploadedPath = path;

      const { data, error } = await supabase
        .from("journal_images")
        .insert({ journal_id: journalId, storage_path: path })
        .select("id, storage_path")
        .single();
      if (error || !data) throw error;

      setJournals((prev) =>
        prev.map((j) =>
          j.id === journalId
            ? {
                ...j,
                images: [
                  ...j.images,
                  {
                    id: data.id,
                    storagePath: data.storage_path,
                    url: imageUrl(data.storage_path),
                  },
                ],
              }
            : j
        )
      );
      return true;
    } catch (err) {
      console.error("Failed to upload journal image", err);
      if (uploadedPath) {
        // The blob made it to storage but the DB row never did -- clean up
        // rather than leaking a file with nothing pointing at it.
        await supabase.storage.from(BUCKET).remove([uploadedPath]);
      }
      showSyncError("Couldn't upload that photo -- try again.");
      return false;
    }
  }

  async function deleteJournalImage(journalId: string, imageId: string) {
    const journal = journals.find((j) => j.id === journalId);
    const image = journal?.images.find((img) => img.id === imageId);
    if (!image) return;
    setJournals((prev) =>
      prev.map((j) =>
        j.id === journalId
          ? { ...j, images: j.images.filter((img) => img.id !== imageId) }
          : j
      )
    );
    // DB row first, storage second -- same reasoning as deleteJournal: a
    // failed DB delete shouldn't leave a journal_images row pointing at an
    // already-removed file.
    const { error } = await supabase
      .from("journal_images")
      .delete()
      .eq("id", imageId);
    if (error) {
      console.error("Failed to delete journal image", error);
      reportSyncError("Couldn't delete that photo -- try again.");
      return;
    }
    await supabase.storage.from(BUCKET).remove([image.storagePath]);
  }

  // ---- Highlights ----

  async function addHighlight(dayDate: string, text: string): Promise<boolean> {
    const trimmed = text.trim();
    if (!trimmed) return false;
    const { data, error } = await supabase
      .from("highlights")
      .insert({ day_date: dayDate, text: trimmed })
      .select("id, day_date, text, created_at")
      .single();
    if (error || !data) {
      console.error("Failed to add highlight", error);
      reportSyncError("Couldn't add that highlight -- try again.");
      return false;
    }
    setHighlights((prev) => [
      ...prev,
      {
        id: data.id,
        dayDate: data.day_date,
        text: data.text,
        createdAt: data.created_at,
      },
    ]);
    return true;
  }

  async function deleteHighlight(id: string) {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    const { error } = await supabase.from("highlights").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete highlight", error);
      reportSyncError("Couldn't delete that highlight -- try again.");
    }
  }

  // ---- Derived ----

  const days: DayTab[] = useMemo(() => {
    const today = todayKey();
    const set = new Set<string>([today]);
    for (const t of todos) set.add(t.dayDate);
    for (const j of journals) set.add(j.dayDate);
    for (const h of highlights) set.add(h.dayDate);
    return [...set]
      .filter((d) => d <= today)
      .sort((a, b) => (a < b ? 1 : -1))
      .map((date) => ({ date, label: dayTabLabel(date) }));
  }, [todos, journals, highlights, timezone]);

  const upcomingTodos = useMemo(() => {
    const today = todayKey();
    return todos
      .filter((t) => !t.done && t.dueDate !== null && t.dueDate >= today)
      .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1));
  }, [todos, timezone]);

  const journalsByLastEdit = useMemo(
    () => [...journals].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [journals]
  );

  const highlightsByDay = useMemo(
    () => [...highlights].sort((a, b) => (a.dayDate < b.dayDate ? 1 : -1)),
    [highlights]
  );

  const streak = useMemo(() => {
    const active = new Set<string>();
    for (const t of todos) active.add(t.dayDate);
    for (const j of journals) active.add(j.dayDate);
    for (const h of highlights) active.add(h.dayDate);

    const today = todayKey();
    let cursor = active.has(today) ? today : shiftKey(today, -1);
    let count = 0;
    while (active.has(cursor)) {
      count++;
      cursor = shiftKey(cursor, -1);
    }
    return count;
  }, [todos, journals, highlights, timezone]);

  return {
    loading,
    view,
    setView,
    todos,
    journals,
    highlights,
    days,
    upcomingTodos,
    journalsByLastEdit,
    highlightsByDay,
    streak,
    syncError,
    dismissSyncError,
    addTodo,
    toggleTodo,
    deleteTodo,
    setTodoDueDate,
    addJournal,
    setJournalContent,
    setJournalTitle,
    deleteJournal,
    addJournalImage,
    deleteJournalImage,
    addHighlight,
    deleteHighlight,
  };
}
