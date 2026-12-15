"use client";

import { useState } from "react";
import type { GalleryCategory, GalleryItem } from "@/types/content";
import { CategoryFilter } from "./CategoryFilter";
import { GalleryRail } from "./GalleryRail";
import { ImageViewer } from "./ImageViewer";

interface GalleryProps {
  categories: readonly GalleryCategory[];
  items: readonly GalleryItem[];
}

export function Gallery({ categories, items }: GalleryProps) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const visible = categoryId ? items.filter((item) => item.categoryId === categoryId) : items;

  return (
    <div className="mt-12">
      <CategoryFilter categories={categories} items={items} selected={categoryId} onSelect={setCategoryId} />
      {/* Remounting on filter change returns the rail to its first image. */}
      <GalleryRail key={categoryId ?? "all"} items={visible} onOpen={setViewerIndex} />
      {viewerIndex !== null && (
        <ImageViewer items={visible} initialIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
    </div>
  );
}
