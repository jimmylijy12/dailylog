"use client";

import { useRef } from "react";

interface GridImage {
  id: string;
  url: string;
}

interface ImageGridProps {
  images: GridImage[];
  onAdd: (file: File) => void;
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

  function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      onAdd(file);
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
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
        className="text-sm text-muted hover:text-accent transition-colors"
      >
        {addLabel}
      </button>
    </div>
  );
}
