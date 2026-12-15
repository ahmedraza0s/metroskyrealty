import { Container } from "@/components/ui/Section";
import type { GalleryCategory, GalleryItem } from "@/types/content";

interface CategoryFilterProps {
  categories: readonly GalleryCategory[];
  items: readonly GalleryItem[];
  selected: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryFilter({ categories, items, selected, onSelect }: CategoryFilterProps) {
  const options = [
    { id: null, label: "All", count: items.length },
    ...categories.map((category) => ({
      ...category,
      count: items.filter((item) => item.categoryId === category.id).length,
    })),
  ];

  return (
    <Container>
      <div role="group" aria-label="Filter images by category" className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id ?? "all"}
            type="button"
            aria-pressed={selected === option.id}
            onClick={() => onSelect(option.id)}
            className="min-h-11 border border-ink/65 px-5 text-sm transition-colors hover:border-accent-strong hover:text-accent-strong active:bg-media aria-pressed:border-ink aria-pressed:bg-highlight aria-pressed:text-ink"
          >
            {option.label} <span className="tabular-nums">({option.count})</span>
          </button>
        ))}
      </div>
    </Container>
  );
}
