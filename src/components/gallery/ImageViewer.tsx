"use client";

import { useEffect, useRef, useState } from "react";
import { MediaFrame } from "@/components/ui/MediaFrame";
import type { GalleryItem } from "@/types/content";
import { GalleryControls } from "./GalleryControls";

interface ImageViewerProps {
  items: readonly GalleryItem[];
  initialIndex: number;
  onClose: () => void;
}

const SWIPE_DISTANCE = 50;

/**
 * Full-screen viewer on a native modal `<dialog>`, which provides the focus
 * trap, Escape to close and focus restore.
 */
export function ImageViewer({ items, initialIndex, onClose }: ImageViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const item = items[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const show = (next: number) => setIndex(Math.max(0, Math.min(items.length - 1, next)));

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
    show(index + (dx < 0 ? 1 : -1));
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Full-screen image viewer"
      data-tone="dark"
      // The close event is queued, so ignore it if the effect has since reopened the dialog.
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-ink p-4 text-page open:flex sm:p-8"
    >
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close()}
          className="min-h-11 min-w-11 text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Close
        </button>
      </div>
      <figure className="flex min-h-0 flex-1 flex-col">
        <div
          className="min-h-0 flex-1 touch-pan-y select-none"
          onPointerDown={(event) => {
            if (event.isPrimary) swipeStart.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          <MediaFrame image={item.image} alt={item.alt} tone="dark" fit="contain" sizes="100vw" className="size-full" />
        </div>
        <figcaption className="py-4 text-sm text-surface">{item.caption}</figcaption>
      </figure>
      <GalleryControls index={index} total={items.length} onChange={show} />
    </dialog>
  );
}
