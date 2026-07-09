"use client";

import { useRef, useState } from "react";

interface GridImage {
  id: string;
  url: string;
}

interface ImageGridProps {
  images: GridImage[];
  onAdd: (file: File) => Promise<boolean>;
  onDelete: (id: string) => void;
  addLabel?: string;
}

export function ImageGrid({
  images,
  onAdd,
  onDelete,
  addLabel = "+ Add photo",
}: ImageGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadCount, setUploadCount] = useState(0);
  const uploading = uploadCount > 0;

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const toUpload = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (toUpload.length === 0) return;
    setUploadCount((n) => n + toUpload.length);
    // Sequential, not Promise.all -- keeps upload order predictable and
    // avoids blasting Supabase Storage with N concurrent uploads if someone
    // selects a big batch of photos at once. onAdd reports failures via the
    // shared sync-error banner rather than throwing, so no try/catch needed.
    for (const file of toUpload) {
      await onAdd(file);
      setUploadCount((n) => n - 1);
    }
  }

  return (
    <div>
      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mb-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square rounded-lg overflow-hidden border border-border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt=""
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => onDelete(img.id)}
                aria-label="Remove image"
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="text-sm text-muted hover:text-accent transition-colors disabled:opacity-50 disabled:cursor-default"
      >
        {uploading
          ? `Uploading${uploadCount > 1 ? ` ${uploadCount}` : ""}…`
          : addLabel}
      </button>
    </div>
  );
}
