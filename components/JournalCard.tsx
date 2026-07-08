"use client";

import { useEffect, useRef } from "react";
import { Journal } from "@/lib/types";
import { formatTimestamp } from "@/lib/dates";
import { ImageGrid } from "./ImageGrid";

interface JournalCardProps {
  journal: Journal;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onAddImage: (file: File) => void;
  onDeleteImage: (imageId: string) => void;
  onDelete: () => void;
}

export function JournalCard({
  journal,
  onTitleChange,
  onContentChange,
  onAddImage,
  onDeleteImage,
  onDelete,
}: JournalCardProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [journal.content]);

  return (
    <div className="bg-background border border-border rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted">
          {formatTimestamp(journal.createdAt)}
        </span>
        <button
          onClick={onDelete}
          className="text-xs text-muted hover:text-accent transition-colors"
        >
          Delete
        </button>
      </div>

      <input
        value={journal.title ?? ""}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder={formatTimestamp(journal.createdAt)}
        className="w-full text-lg font-semibold bg-transparent outline-none placeholder:text-muted/60 text-foreground mb-2"
      />

      <textarea
        ref={textareaRef}
        value={journal.content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder="Write about your day..."
        rows={1}
        className="w-full min-h-[180px] resize-none overflow-hidden bg-transparent outline-none text-[15px] leading-7 text-foreground placeholder:text-muted mb-4"
      />

      <ImageGrid
        images={journal.images}
        onAdd={onAddImage}
        onDelete={onDeleteImage}
      />
    </div>
  );
}
