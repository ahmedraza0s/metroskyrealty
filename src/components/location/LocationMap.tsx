import { GroupGlyph } from "@/components/location/GroupIcon";
import { groupOf, locationIntro, nearby, placeUrl } from "@/content/location";
import { siteConfig } from "@/lib/site";

/*
 * A clean vector map (sharp at any size). Marker positions, roads and rings are
 * stylised and not to scale; names, numbers and distances come from the
 * location content and are labelled directly on the map.
 */
const VIEW = "0 -50 1200 1400";
/* Backdrop roads are stretched a little to fill the sheet; markers and rings are shifted down. */
const SY = 1.18;
const SHIFT = 105;
const stretch = (d: string) => {
  let n = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (num) => (n++ % 2 ? String(Math.round(Number(num) * SY)) : num));
};
const centre = { x: 600, y: 545 };
/* The whole composition is opened up a little around the project. */
const SPREAD = 1.14;
const radii = [165, 330, 470].map((r) => r * SPREAD);

/* Where each destination's marker sits, before the spread. */
const markerAt: Record<string, readonly [number, number]> = {
  amanora: [796, 155],
  park: [124, 243],
  bus: [796, 315],
  clinic: [261, 387],
  plaza: [126, 505],
  hospital: [771, 549],
  mall: [268, 655],
  school: [551, 705],
  bishops: [826, 792],
  resort: [431, 872],
};
const spread = ([x, y]: readonly [number, number]) => [centre.x + (x - centre.x) * SPREAD, centre.y + (y - centre.y) * SPREAD] as const;

/* Label metrics, in map units. */
const NAME = 30;
const KM = 24;
const CHAR = 13.6;
const KM_CHAR = 12.8;
const MARKER_R = 32;

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
type Side = "right" | "left" | "above" | "below";

const hits = (a: Box, b: Box, margin = 0) => a.x0 < b.x1 + margin && a.x1 > b.x0 - margin && a.y0 < b.y1 + margin && a.y1 > b.y0 - margin;

function wrap(name: string, max: number) {
  const lines: string[] = [];
  for (const word of name.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

interface Label {
  side: Side;
  box: Box;
  lines: string[];
}

/*
 * Labels are placed one by one, nearest first: each takes the first position
 * (outward from the project first) that clears every marker, ring label, the
 * project and the labels already placed.
 */
function placeLabels() {
  const points = nearby.flatMap((place) => {
    const raw = markerAt[place.id];
    return raw ? [{ place, at: spread(raw) }] : [];
  });
  const fixed: Box[] = [
    { x0: 470, y0: 425, x1: 730, y1: 655 },
    ...radii.map((r) => ({ x0: centre.x - 46, y0: centre.y - r - 22, x1: centre.x + 46, y1: centre.y - r + 22 })),
    ...points.map(({ at }) => ({ x0: at[0] - MARKER_R - 8, y0: at[1] - MARKER_R - 8, x1: at[0] + MARKER_R + 8, y1: at[1] + MARKER_R + 8 })),
  ];
  const placed: Box[] = [];
  const result = new Map<string, Label>();

  for (const { place, at } of points) {
    const near: Side = at[0] >= centre.x ? "right" : "left";
    const far: Side = near === "right" ? "left" : "right";
    /* Beside the marker first (nudged up or down if needed), above or below last. */
    const options: ReadonlyArray<readonly [Side, number]> = [
      [near, 0],
      [near, -38],
      [near, 38],
      [far, 0],
      [far, -38],
      [far, 38],
      ["above", 0],
      ["below", 0],
    ];
    let chosen: Label | null = null;
    let fallback: Label | null = null;
    const own = fixed.filter((item) => !(Math.abs((item.x0 + item.x1) / 2 - at[0]) < 1 && Math.abs((item.y0 + item.y1) / 2 - at[1]) < 1));

    /* The full name in every position first; a name is only broken into more lines when nothing else fits. */
    search: for (const max of [30, 18, 12]) {
      for (const [side, dy] of options) {
        const lines = wrap(place.name, max);
        const width = Math.max(Math.max(...lines.map((line) => line.length)) * CHAR, `${place.km.toFixed(1)} km`.length * KM_CHAR) + 18;
        const height = lines.length * 33 + 34;
        const x0 = side === "right" ? at[0] + MARKER_R + 12 : side === "left" ? at[0] - MARKER_R - 12 - width : at[0] - width / 2;
        const y0 = side === "above" ? at[1] - MARKER_R - 12 - height : side === "below" ? at[1] + MARKER_R + 12 : at[1] - 24 + dy;
        const box = { x0, y0, x1: x0 + width, y1: y0 + height };
        const inside = box.x0 >= 16 && box.x1 <= 1184 && box.y0 + SHIFT >= 30 && box.y1 + SHIFT <= 1270;
        const clear = inside && !own.some((item) => hits(box, item, 4)) && !placed.some((item) => hits(box, item, 8));
        const label = { side, box, lines };
        fallback ??= label;
        if (clear) {
          chosen = label;
          break search;
        }
      }
    }
    const label = chosen ?? fallback;
    if (label) {
      placed.push(label.box);
      result.set(place.id, label);
    }
  }
  return { points, labels: result };
}

const { points, labels } = placeLabels();

/* Roads: [id, path, major]. Only the relevant ones are drawn; names are those on the client's artwork. */
const roads: readonly (readonly [string, string, boolean])[] = [
  ["hadapsar", "M-80 330C120 300 280 330 430 262S740 190 960 232S1160 330 1290 500", true],
  ["mohammadwadi", "M300 900C420 830 520 740 610 665S800 575 1000 570", true],
  ["kondhwa", "M-80 700C80 770 220 830 300 900S420 1020 440 1180", true],
  ["nibm", "M960 640C1060 615 1160 650 1290 700", true],
  ["ring", "M930 150C1050 280 1130 480 1150 760S1170 1000 1250 1180", true],
  ["a", "M-80 470C150 440 330 400 600 395S900 330 960 250", false],
  ["b", "M120 -60C180 100 250 230 300 330S380 560 440 700S470 960 440 1180", false],
  ["e", "M700 235C740 330 800 420 850 560S900 700 960 700", false],
  ["j", "M330 700C450 640 520 600 560 560", false],
  ["i", "M700 760C780 820 880 880 1000 960", false],
];

export function LocationMap() {
  return (
    <figure className="flex h-full flex-col">
      <div className="location-map relative aspect-[6/7] w-full overflow-hidden">
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid meet" role="group" aria-label={`Illustrated map around ${siteConfig.name}, ${locationIntro.area}`} className="absolute inset-0 size-full">
          <defs>
            {roads.map(([id, d]) => (
              <path key={id} id={`lm-road-${id}`} d={stretch(d)} />
            ))}
            <pattern id="lm-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V60" fill="none" className="lm-grid-line" strokeWidth="1" />
            </pattern>
            <radialGradient id="lm-wash" cx="50%" cy="50%" r="50%">
              <stop offset="0" className="lm-stop-glow" stopOpacity="0.55" />
              <stop offset="0.55" className="lm-stop-glow" stopOpacity="0.16" />
              <stop offset="1" className="lm-stop-glow" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lm-vignette" cx="50%" cy="46%" r="75%">
              <stop offset="0.6" className="lm-stop-edge" stopOpacity="0" />
              <stop offset="1" className="lm-stop-edge" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id="lm-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0" className="lm-stop-gold" stopOpacity="0.32" />
              <stop offset="0.6" className="lm-stop-gold" stopOpacity="0.1" />
              <stop offset="1" className="lm-stop-gold" stopOpacity="0" />
            </radialGradient>
            <filter id="lm-shadow" x="-40%" y="-40%" width="180%" height="190%">
              <feDropShadow dx="0" dy="5" stdDeviation="5" className="lm-shadow-soft" />
            </filter>
            <filter id="lm-shadow-strong" x="-30%" y="-30%" width="160%" height="200%">
              <feDropShadow dx="0" dy="9" stdDeviation="9" className="lm-shadow-deep" />
            </filter>
          </defs>

          <rect x="-1200" y="-600" width="3600" height="2800" className="lm-paper" />
          <rect x="-1200" y="-600" width="3600" height="2800" fill="url(#lm-grid)" aria-hidden="true" />
          <circle cx={centre.x} cy={centre.y + SHIFT} r={radii[2] * 1.5} fill="url(#lm-wash)" aria-hidden="true" />

          {/* Roads: a soft corridor under a fine core line. */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {roads.map(([id, , major]) => (
              <use key={`${id}-b`} href={`#lm-road-${id}`} strokeWidth={major ? 15 : 8} className={major ? "lm-corridor-major" : "lm-corridor-minor"} />
            ))}
            {roads.map(([id, , major]) => (
              <use key={id} href={`#lm-road-${id}`} strokeWidth={major ? 4.5 : 2.2} className={major ? "lm-road-major" : "lm-road-minor"} />
            ))}
          </g>

          <g aria-hidden="true" className="lm-roadname" fontSize="21" fontStyle="italic" letterSpacing="1.2">
            <text dy="-14"><textPath href="#lm-road-hadapsar" startOffset="42%">Hadapsar Rd</textPath></text>
            <text dy="-14"><textPath href="#lm-road-kondhwa" startOffset="28%">Kondhwa Rd</textPath></text>
            <text dy="-14"><textPath href="#lm-road-nibm" startOffset="25%">NIBM Rd</textPath></text>
          </g>

          <g transform={`translate(0 ${SHIFT})`}>
            {/* Distance zones: tinted bands with dotted edges. */}
            <g aria-hidden="true">
              {[...radii].reverse().map((r, index) => (
                <circle key={r} cx={centre.x} cy={centre.y} r={r} className="lm-zone" style={{ opacity: 0.5 + index * 0.35 }} />
              ))}
              {radii.map((r) => (
                <circle key={`ring-${r}`} cx={centre.x} cy={centre.y} r={r} fill="none" strokeWidth="3.2" strokeDasharray="0.1 11" strokeLinecap="round" className="lm-ring" />
              ))}
            </g>
            {locationIntro.radiiKm.map((km, index) => (
              <g key={km} aria-hidden="true" transform={`translate(${centre.x} ${centre.y - radii[index]})`}>
                <rect x="-42" y="-17" width="84" height="34" rx="17" className="lm-pill" filter="url(#lm-shadow)" />
                <text textAnchor="middle" y="7" fontSize="19" fontWeight="700" letterSpacing="1.2" className="lm-pill-text">{km} km</text>
              </g>
            ))}

            {/* Fine lines from the project to each destination. */}
            <g aria-hidden="true" fill="none" strokeLinecap="round">
              {points.map(({ place, at }) => (
                <line key={place.id} x1={centre.x} y1={centre.y - 44} x2={at[0]} y2={at[1]} strokeWidth="1.6" strokeDasharray="2 9" className="lm-spoke" />
              ))}
            </g>

            {/* Project: the focal point. */}
            <g>
              <title>{siteConfig.name}</title>
              <circle cx={centre.x} cy={centre.y - 44} r="150" fill="url(#lm-halo)" aria-hidden="true" />
              <circle cx={centre.x} cy={centre.y - 44} r="58" className="lm-pulse" aria-hidden="true" />
              <circle cx={centre.x} cy={centre.y - 44} r="58" fill="none" strokeWidth="1.6" className="lm-pin-ring" />
              <g filter="url(#lm-shadow-strong)">
                <path d={`M${centre.x - 28} ${centre.y - 22}L${centre.x} ${centre.y + 14}L${centre.x + 28} ${centre.y - 22}Z`} className="lm-project" />
                <circle cx={centre.x} cy={centre.y - 44} r="44" className="lm-project" />
              </g>
              <circle cx={centre.x} cy={centre.y - 44} r="35" fill="none" strokeWidth="1" className="lm-pin-ring" />
              <g className="lm-glyph" transform={`translate(${centre.x} ${centre.y - 44}) scale(0.62)`}>
                <rect x="-22" y="-8" width="14" height="30" />
                <rect x="-7" y="-28" width="15" height="50" />
                <rect x="9" y="-14" width="14" height="36" />
              </g>
              <g filter="url(#lm-shadow-strong)">
                <rect x={centre.x - 128} y={centre.y + 34} width="256" height="58" rx="6" className="lm-project" />
              </g>
              <rect x={centre.x - 122} y={centre.y + 40} width="244" height="46" rx="3" fill="none" strokeWidth="1" className="lm-plaque-line" />
              <text x={centre.x} y={centre.y + 63} textAnchor="middle" fontSize="23" fontWeight="600" letterSpacing="2.5" className="lm-plaque-name">{siteConfig.shortName.toUpperCase()}</text>
              <text x={centre.x} y={centre.y + 78} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="3.4" className="lm-plaque-sub">{siteConfig.byline.toUpperCase()}</text>
            </g>

            {/* Destinations: category markers, labelled with name and distance. */}
            {points.map(({ place, at }) => {
              const label = labels.get(place.id);
              if (!label) return null;
              const { box, lines, side } = label;
              const anchor = side === "left" ? "end" : side === "right" ? "start" : "middle";
              const x = side === "left" ? box.x1 - 9 : side === "right" ? box.x0 + 9 : (box.x0 + box.x1) / 2;
              return (
                <a key={place.id} href={placeUrl(place)} target="_blank" rel="noopener noreferrer" data-group={groupOf[place.category]} className="lm" aria-label={`${place.name}, ${place.km.toFixed(1)} km, open in Google Maps (new tab)`}>
                  <circle cx={at[0]} cy={at[1]} r="72" className="lm-hit" />
                  <g className="lm-pin" style={{ transformOrigin: `${at[0]}px ${at[1]}px` }}>
                    <circle cx={at[0]} cy={at[1]} r={MARKER_R} className="lm-marker" filter="url(#lm-shadow)" />
                    <circle cx={at[0]} cy={at[1]} r={MARKER_R - 7} fill="none" strokeWidth="1" className="lm-marker-inner" />
                    <g className="lm-icon">
                      <GroupGlyph id={groupOf[place.category]} x={at[0]} y={at[1]} size={30} />
                    </g>
                  </g>
                  {lines.map((line, index) => (
                    <text key={line} x={x} y={box.y0 + 31 + index * 33} textAnchor={anchor} fontSize={NAME} fontWeight="600" className="lm-name">{line}</text>
                  ))}
                  <text x={x} y={box.y0 + 24 + lines.length * 33 + 6} textAnchor={anchor} fontSize={KM} fontWeight="700" letterSpacing="0.8" className="lm-km">{place.km.toFixed(1)} km</text>
                </a>
              );
            })}
          </g>

          <rect x="-1200" y="-600" width="3600" height="2800" fill="url(#lm-vignette)" pointerEvents="none" aria-hidden="true" />

          {/* Compass. */}
          <g aria-hidden="true" transform="translate(1090 118)">
            <circle r="44" className="lm-compass-ring" fill="none" strokeWidth="1.4" />
            <circle r="36" className="lm-compass-ring" fill="none" strokeWidth="0.8" strokeDasharray="1 5" />
            <path d="M0 -30L8 0L0 -6L-8 0Z" className="lm-north" />
            <path d="M0 30L8 0L0 6L-8 0Z" className="lm-north-s" />
            <text y="-52" textAnchor="middle" fontSize="19" fontWeight="700" letterSpacing="1" className="lm-north-n">N</text>
          </g>
        </svg>
        <div aria-hidden="true" className="lm-frame" />
      </div>

      <figcaption className="mt-3 text-xs leading-5 text-ink">
        <span className="font-semibold">{locationIntro.note}.</span> {locationIntro.method}
      </figcaption>
    </figure>
  );
}
