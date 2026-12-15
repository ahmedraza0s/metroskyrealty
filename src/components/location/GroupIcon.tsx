import type { GroupId } from "@/content/location";

const paths: Record<GroupId, React.ReactNode> = {
  education: (
    <>
      <path d="m2 9 10-5 10 5-10 5z" />
      <path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5" />
    </>
  ),
  healthcare: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  shopping: (
    <>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  leisure: (
    <>
      <path d="M12 21v-8" />
      <path d="M12 13c-4 0-6-3-6-7 4 0 6 3 6 7ZM12 13c4 0 6-3 6-7-4 0-6 3-6 7Z" />
    </>
  ),
  connectivity: (
    <>
      <rect x="5" y="3.5" width="14" height="13" rx="2" />
      <path d="M5 11h14M8 20l1.5-3.5M16 20l-1.5-3.5" />
    </>
  ),
};

export function GroupIcon({ id, className = "size-5 text-ink" }: { id: GroupId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`${className} shrink-0`}>
      {paths[id]}
    </svg>
  );
}

/** The same icons, drawn inside another SVG, centred on (x, y) and `size` units wide. */
export function GroupGlyph({ id, x, y, size }: { id: GroupId; x: number; y: number; size: number }) {
  const scale = size / 24;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${scale})`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {paths[id]}
    </g>
  );
}
