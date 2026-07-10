"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { View } from "@/lib/types";
import { useJournalApp } from "@/lib/useJournalApp";
import { todayKey, dayTabLabel, journalTitle } from "@/lib/dates";
import { Landing } from "@/components/Landing";
import { Onboarding } from "@/components/Onboarding";
import { Paywall } from "@/components/Paywall";
import { CheckoutSuccess } from "@/components/CheckoutSuccess";
import { usePaywall } from "@/lib/usePaywall";
import { Sidebar } from "@/components/Sidebar";
import { DayPage } from "@/components/DayPage";
import { UpcomingView } from "@/components/UpcomingView";
import { JournalsView } from "@/components/JournalsView";
import { JournalCard } from "@/components/JournalCard";
import { HighlightsView } from "@/components/HighlightsView";
import { DaysView } from "@/components/DaysView";
import { CalendarView } from "@/components/CalendarView";
import { SettingsModal, Section as SettingsSection } from "@/components/SettingsModal";
import { FeedbackModal } from "@/components/FeedbackModal";
import { SearchPalette, RecentItem } from "@/components/SearchPalette";
import { ChevronLeftIcon, PanelIcon, SettingsIcon } from "@/components/icons";

function viewKey(view: View): string {
  switch (view.type) {
    case "day":
      return `day:${view.date}`;
    case "journal":
      return `journal:${view.journalId}`;
    default:
      return view.type;
  }
}

function JournalApp() {
  const app = useJournalApp();
  const { view, setView } = app;
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>("account");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const pendingG = useRef(false);
  const pendingGTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const navigate = useCallback(
    (next: View) => {
      setView(next);
      const label =
        next.type === "day"
          ? dayTabLabel(next.date)
          : next.type === "upcoming"
          ? "Upcoming"
          : next.type === "journals"
          ? "Journals"
          : next.type === "highlights"
          ? "Highlights"
          : next.type === "days"
          ? "My Days"
          : next.type === "calendar"
          ? "Calendar"
          : journalTitle(
              app.journals.find((j) => j.id === next.journalId) ?? {
                id: "",
                dayDate: todayKey(),
                title: "Journal",
                content: "",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                images: [],
              }
            );
      const key = viewKey(next);
      setRecent((prev) =>
        [{ key, label, view: next }, ...prev.filter((r) => r.key !== key)].slice(
          0,
          3
        )
      );
    },
    [setView, app.journals]
  );

  // Reset scroll on every view change -- the scrollable <main> is a single
  // persistent DOM node across navigations (view swaps content, it doesn't
  // remount), so without this a new page opens wherever the previous one
  // happened to be scrolled to instead of at the top.
  const currentViewKey = viewKey(view);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [currentViewKey]);

  const handleNewJournal = useCallback(async () => {
    const date = view.type === "day" ? view.date : todayKey();
    const id = await app.addJournal(date);
    if (id) navigate({ type: "day", date });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, app.addJournal, navigate]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (paletteOpen) return;

      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      if (pendingG.current) {
        pendingG.current = false;
        if (pendingGTimer.current) clearTimeout(pendingGTimer.current);
        if (key === "t") navigate({ type: "day", date: todayKey() });
        else if (key === "u") navigate({ type: "upcoming" });
        else if (key === "j") navigate({ type: "journals" });
        else if (key === "h") navigate({ type: "highlights" });
        else if (key === "c") navigate({ type: "calendar" });
        return;
      }

      if (key === "g") {
        pendingG.current = true;
        pendingGTimer.current = setTimeout(() => {
          pendingG.current = false;
        }, 1500);
      } else if (key === "q") {
        e.preventDefault();
        handleNewJournal();
      } else if (key === "m") {
        setSidebarOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, navigate, handleNewJournal]);

  const detailJournal =
    view.type === "journal"
      ? app.journals.find((j) => j.id === view.journalId)
      : null;

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      <div
        className={`shrink-0 transition-[margin] duration-200 ${
          sidebarOpen ? "ml-0" : "-ml-72"
        }`}
      >
        <Sidebar
          view={view}
          onNavigate={navigate}
          days={app.days}
          upcomingCount={app.upcomingTodos.length}
          journalCount={app.journals.length}
          streak={app.streak}
          onNewJournal={handleNewJournal}
          onOpenSearch={() => setPaletteOpen(true)}
          onToggle={() => setSidebarOpen(false)}
          onOpenFeedback={() => setFeedbackOpen(true)}
          onOpenBilling={() => {
            setSettingsSection("billing");
            setSettingsOpen(true);
          }}
        />
      </div>

      <main ref={mainRef} className="flex-1 overflow-y-auto bg-surface relative">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="fixed top-4 left-4 z-40 p-1.5 rounded-md text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
          >
            <PanelIcon />
          </button>
        )}

        <button
          onClick={() => {
            setSettingsSection("account");
            setSettingsOpen(true);
          }}
          aria-label="Settings"
          className="fixed top-4 right-4 z-40 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium text-muted hover:bg-foreground/8 hover:text-foreground transition-colors"
        >
          <SettingsIcon />
          Settings
        </button>

        {app.loading ? (
          <p className="text-center text-muted pt-20">Loading…</p>
        ) : view.type === "day" ? (
          <DayPage
            date={view.date}
            todos={app.todos.filter((t) => t.dayDate === view.date)}
            journals={app.journals.filter((j) => j.dayDate === view.date)}
            highlights={app.highlights.filter((h) => h.dayDate === view.date)}
            streak={app.streak}
            onAddJournal={handleNewJournal}
            onJournalTitleChange={app.setJournalTitle}
            onJournalContentChange={app.setJournalContent}
            onJournalAddImage={app.addJournalImage}
            onJournalDeleteImage={app.deleteJournalImage}
            onJournalDelete={app.deleteJournal}
            onAddTodo={(text) => app.addTodo(view.date, text)}
            onToggleTodo={app.toggleTodo}
            onDeleteTodo={app.deleteTodo}
            onSetTodoDueDate={app.setTodoDueDate}
            onAddHighlight={(text) => app.addHighlight(view.date, text)}
            onDeleteHighlight={app.deleteHighlight}
          />
        ) : view.type === "upcoming" ? (
          <UpcomingView
            todos={app.upcomingTodos}
            onToggle={app.toggleTodo}
            onDelete={app.deleteTodo}
            onSetDueDate={app.setTodoDueDate}
            onOpenDay={(date) => navigate({ type: "day", date })}
          />
        ) : view.type === "journals" ? (
          <JournalsView
            journals={app.journalsByLastEdit}
            onOpen={(journalId) => navigate({ type: "journal", journalId })}
          />
        ) : view.type === "highlights" ? (
          <HighlightsView
            highlights={app.highlightsByDay}
            onDelete={app.deleteHighlight}
          />
        ) : view.type === "days" ? (
          <DaysView
            days={app.days}
            todos={app.todos}
            journals={app.journals}
            highlights={app.highlights}
            onOpen={(date) => navigate({ type: "day", date })}
            onAddJournal={app.addJournal}
            onJournalTitleChange={app.setJournalTitle}
            onJournalContentChange={app.setJournalContent}
            onJournalAddImage={app.addJournalImage}
            onJournalDeleteImage={app.deleteJournalImage}
            onJournalDelete={app.deleteJournal}
            onAddTodo={app.addTodo}
            onToggleTodo={app.toggleTodo}
            onDeleteTodo={app.deleteTodo}
            onSetTodoDueDate={app.setTodoDueDate}
            onAddHighlight={app.addHighlight}
            onDeleteHighlight={app.deleteHighlight}
          />
        ) : view.type === "calendar" ? (
          <CalendarView
            todos={app.todos}
            journals={app.journals}
            highlights={app.highlights}
            onOpenDay={(date) => navigate({ type: "day", date })}
          />
        ) : view.type === "journal" ? (
          <div className="max-w-3xl mx-auto px-10 py-10">
            <button
              onClick={() => navigate({ type: "journals" })}
              className="flex items-center gap-1 text-sm text-muted hover:text-accent transition-colors mb-6"
            >
              <ChevronLeftIcon />
              Journals
            </button>
            {detailJournal ? (
              <JournalCard
                journal={detailJournal}
                onTitleChange={(t) => app.setJournalTitle(detailJournal.id, t)}
                onContentChange={(c) =>
                  app.setJournalContent(detailJournal.id, c)
                }
                onAddImage={(f) => app.addJournalImage(detailJournal.id, f)}
                onDeleteImage={(imgId) =>
                  app.deleteJournalImage(detailJournal.id, imgId)
                }
                onDelete={() => app.deleteJournal(detailJournal.id)}
              />
            ) : (
              <p className="text-sm text-muted">Journal not found.</p>
            )}
          </div>
        ) : null}
      </main>

      <SearchPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        journals={app.journalsByLastEdit}
        todos={app.todos}
        highlights={app.highlights}
        days={app.days}
        recent={recent}
        onNavigate={navigate}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        initialSection={settingsSection}
      />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      {app.syncError && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-lg bg-foreground text-background text-sm shadow-lg max-w-md">
          <span className="flex-1">{app.syncError}</span>
          <button
            onClick={app.dismissSyncError}
            aria-label="Dismiss"
            className="shrink-0 text-background/70 hover:text-background"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const paywall = usePaywall();
  const [confirmingCheckout, setConfirmingCheckout] = useState(false);
  const [checkoutSyncDelayed, setCheckoutSyncDelayed] = useState(false);
  const [redirectingToCheckout, setRedirectingToCheckout] = useState(false);
  const [subscriptionConfirmed, setSubscriptionConfirmed] = useState(false);
  // Captured once via the lazy useState initializer, before anything strips
  // the query param -- reading window.location.search fresh inside the
  // effect body races with React Strict Mode's double-invoke in dev, since
  // the first invocation's replaceState() erases the param before the
  // second (persisting) invocation re-checks it.
  const [isCheckoutSuccess] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("checkout") === "success";
  });

  // The poll loop below runs inside an effect closure captured once (see the
  // eslint-disable at the bottom), so `paywall.locked` as seen there is
  // whatever it was on that first render -- never updated. Route through a
  // ref so each iteration can check the *current* locked state instead of a
  // stale one, otherwise a successful subscription still burns the full
  // ~45s poll window before the UI notices.
  const paywallRef = useRef(paywall);
  paywallRef.current = paywall;

  useEffect(() => {
    if (!isCheckoutSuccess) return;
    window.history.replaceState({}, "", window.location.pathname);
    setConfirmingCheckout(true);
    setCheckoutSyncDelayed(false);

    // The webhook that marks the subscription active can land a beat after
    // the redirect back from Stripe -- real production webhook latency runs
    // noticeably longer than local `stripe listen` testing did, so poll for
    // up to ~45s before giving up, instead of flashing the paywall at
    // someone who just paid.
    let cancelled = false;
    let attempts = 0;
    const MAX_ATTEMPTS = 30;
    const poll = async () => {
      if (cancelled) return;
      attempts++;
      await paywallRef.current.refreshSubscription();
      if (cancelled) return;
      if (!paywallRef.current.locked) {
        setConfirmingCheckout(false);
        setSubscriptionConfirmed(true);
        return;
      }
      if (attempts >= MAX_ATTEMPTS) {
        setConfirmingCheckout(false);
        setCheckoutSyncDelayed(true);
        return;
      }
      setTimeout(poll, 1500);
    };
    poll();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCheckoutSuccess]);

  if (!authLoaded) return null;
  if (!isSignedIn) return <Landing />;

  if (redirectingToCheckout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-muted">Redirecting to checkout…</p>
      </div>
    );
  }

  if (paywall.loading) return null;

  if (!paywall.onboarded) {
    return (
      <Onboarding
        onComplete={paywall.markOnboarded}
        onCheckoutRedirecting={setRedirectingToCheckout}
      />
    );
  }

  if (subscriptionConfirmed) {
    return <CheckoutSuccess onContinue={() => setSubscriptionConfirmed(false)} />;
  }

  if (confirmingCheckout && paywall.locked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-muted">Finishing up…</p>
      </div>
    );
  }
  if (checkoutSyncDelayed && paywall.locked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background px-6 text-center">
        <p className="text-sm font-medium text-foreground">
          Still confirming your subscription…
        </p>
        <p className="text-sm text-muted max-w-sm">
          This is taking longer than usual, but your payment likely went
          through. Try checking again in a moment.
        </p>
        <button
          onClick={() => {
            setCheckoutSyncDelayed(false);
            paywall.refreshSubscription();
          }}
          className="mt-2 px-4 py-2 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
        >
          Check again
        </button>
      </div>
    );
  }
  if (paywall.locked) return <Paywall />;

  return <JournalApp />;
}
