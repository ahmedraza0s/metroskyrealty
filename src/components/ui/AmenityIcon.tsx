import type { Amenity } from "@/types/content";

/** One drawing set: 32px grid, 1.25 stroke, round ends. */
const paths: Record<Amenity["icon"], string> = {
  pool: "M11 20V8a3 3 0 0 1 6 0M20 20V8a3 3 0 0 1 6 0M11 12h9M11 17h9M3 24c2.2 0 2.2-2 4.3-2s2.2 2 4.4 2 2.1-2 4.3-2 2.2 2 4.3 2 2.2-2 4.4-2 2.1 2 4.3 2M3 28c2.2 0 2.2-2 4.3-2s2.2 2 4.4 2 2.1-2 4.3-2 2.2 2 4.3 2 2.2-2 4.4-2 2.1 2 4.3 2",
  kettlebell: "M11 13.6C8.5 8 10 4 16 4s7.5 4 5 9.6M13.5 12.4C12 9.5 12.5 7.5 16 7.5s4 2 2.5 4.9M11 13.6a9 9 0 0 0 .5 14.4h9a9 9 0 0 0 .5-14.4 9 9 0 0 0-10 0Z",
  dumbbell: "M11 16h10M8 9h3v14H8zM21 9h3v14h-3zM4 12h4v8H4zM24 12h4v8h-4zM2 16h2M28 16h2",
  lawn: "M4 6c6 6 18 6 24 0M9 9.5v3M16 11v3M23 9.5v3M3 27h26M8 27c0-3-1-5-3-6M8 27c0-4 1-6 3-8M24 27c0-4-1-6-3-8M24 27c0-3 1-5 3-6M16 27v-7",
  games: "M13 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM18.5 19.5l7 8.5a2 2 0 0 0 3-2.6L21 18M7 24a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
  multipurpose: "M4 5h24v14H4zM16 19v4M11 23h10M6 29v-3h5v3M13.5 29v-3h5v3M21 29v-3h5v3",
};

export function AmenityIcon({ name, className = "" }: { name: Amenity["icon"]; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  );
}
