interface GalleryControlsProps {
  index: number;
  total: number;
  onChange: (index: number) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

const buttonClass =
  "size-12 border border-current/65 text-lg transition-colors hover:border-current hover:bg-current/10 active:bg-current/20 aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:border-current/65 aria-disabled:hover:bg-transparent";

/**
 * `aria-disabled` rather than `disabled`, so keyboard focus is not lost when
 * the first or last image is reached.
 */
export function GalleryControls({ index, total, onChange }: GalleryControlsProps) {
  const isFirst = index <= 0;
  const isLast = index >= total - 1;

  return (
    <div className="flex items-center gap-5">
      <p aria-live="polite" aria-atomic="true" className="text-sm tabular-nums tracking-[0.18em]">
        <span className="sr-only">Image </span>
        {pad(index + 1)}
        <span aria-hidden="true"> / </span>
        <span className="sr-only"> of </span>
        {pad(total)}
      </p>
      <div aria-hidden="true" className="h-px flex-1 bg-current/25">
        <div
          className="h-px origin-left bg-accent transition-transform"
          style={{ transform: `scaleX(${(index + 1) / total})` }}
        />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          aria-label="Previous image"
          aria-disabled={isFirst}
          onClick={() => !isFirst && onChange(index - 1)}
          className={buttonClass}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          aria-label="Next image"
          aria-disabled={isLast}
          onClick={() => !isLast && onChange(index + 1)}
          className={buttonClass}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
