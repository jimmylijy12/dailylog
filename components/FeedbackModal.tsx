"use client";

import { useState } from "react";
import { useSupabaseClient } from "@/lib/useSupabaseClient";

type Category = "bug" | "feature" | "feedback";

const CATEGORIES: { id: Category; label: string }[] = [
  { id: "bug", label: "Bug" },
  { id: "feature", label: "Feature idea" },
  { id: "feedback", label: "General feedback" },
];

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const supabase = useSupabaseClient();
  const [category, setCategory] = useState<Category>("bug");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleClose() {
    setMessage("");
    setCategory("bug");
    setSent(false);
    setError(null);
    onClose();
  }

  async function submit() {
    if (!message.trim()) return;
    setSubmitting(true);
    setError(null);
    const { error: submitError } = await supabase
      .from("feedback")
      .insert({ category, message: message.trim() });
    setSubmitting(false);
    if (submitError) {
      console.error("Failed to submit feedback", submitError);
      setError("Couldn't send that -- check your connection and try again.");
      return;
    }
    setSent(true);
    setTimeout(handleClose, 1200);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md bg-surface rounded-xl shadow-2xl border border-border overflow-hidden">
        <div className="flex items-center justify-between px-5 h-14 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Give feedback
          </h2>
          <button
            onClick={handleClose}
            aria-label="Close"
            className="text-muted hover:text-foreground text-lg leading-none transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <p className="text-sm text-foreground py-8 text-center">
              Thanks, got it.
            </p>
          ) : (
            <>
              <div className="flex gap-2 mb-4">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-colors ${
                      category === c.id
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border text-foreground hover:border-accent/40"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  category === "bug"
                    ? "What went wrong, and what did you expect instead?"
                    : category === "feature"
                    ? "What would you like DailyLog to do?"
                    : "Anything on your mind?"
                }
                rows={5}
                className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent/60 transition-colors placeholder:text-muted mb-4"
              />

              {error && (
                <p className="text-sm text-red-500 mb-4">{error}</p>
              )}

              <button
                onClick={submit}
                disabled={!message.trim() || submitting}
                className="w-full px-4 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? "Sending…" : "Send feedback"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
