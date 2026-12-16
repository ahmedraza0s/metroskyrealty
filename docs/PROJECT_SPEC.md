# Phoenix Towers by Metro Sky: project specification

Status: scroll-driven hero and homepage structure built; awaiting content and review.

## Overview

| Item | Value |
| --- | --- |
| Project | Phoenix Towers by Metro Sky (official name; the earlier temporary name is retired) |
| Client | To be confirmed |
| Domain | Not confirmed; set `NEXT_PUBLIC_SITE_URL` when it is |
| Type | Premium real-estate project website |
| Scope | Frontend only |
| Enquiries | `/enquire` page, validated in the browser; Google Forms to be integrated later (nothing is sent yet) |

## Stack

Next.js 16.4.6 (App Router), React and React DOM 19.3.0, TypeScript 5.9, Tailwind CSS 4.3.3 through `@tailwindcss/turbopack`, GSAP 3.15.1 with ScrollTrigger, React Compiler 1.0.0. `next.config.ts` also enables `cacheComponents` and `partialPrefetching`.

## Identity: a nine-colour palette, one identity per section

Warm Ivory #F5EFE3, Deep Emerald #173F38, Burnt Terracotta #B96F50, Champagne Gold #C6A15B, Slate Blue #8494A0, Charcoal #343B38, Warm Sand #D9C5AA, Soft Sage #A8B5A0, Blush Beige #F0D8C5. Green stays a brand colour but not the colour of every section; light and dark sections alternate.

| Section | Combination |
| --- | --- |
| Hero | The picture; emerald and charcoal lettering, champagne accents |
| Project | Ivory and sand surfaces, terracotta as the second voice |
| Gallery | Deep charcoal stage with an emerald glow, ivory lettering (engine and animation unchanged) |
| Amenities | Warm sand, terracotta and emerald |
| Location | Ivory; slate and sage roads, terracotta and champagne markers, charcoal labels; only the project marker is emerald |
| Enquire | Deep emerald with champagne details and ivory lettering |
| Footer | Charcoal |

Semantic tokens (components use these, not base colours): `page` ivory; `surface` sand step; `ink` emerald; `line` and `accent` and `highlight` champagne gold (never text on light); `accent-strong` terracotta darkened for AA (small lettering on light, gold on dark); `night` charcoal for the footer. Sections scope their own variants in `globals.css`.

Type: Cormorant Garamond (headings, 500 to 700, italic for the hero accent), Manrope (body and interface).

## Design direction

The reference, https://azimuteresidencial.com.br/, informs behaviour and presentation quality only.

| Pattern | Our adaptation |
| --- | --- |
| Horizontal galleries | Native scroll-snap rail, so swipe, trackpad and keyboard work without JavaScript |
| Large architectural photography | Full-bleed frames with square edges and generous ivory space |
| Counters and arrows | Tabular Manrope figures, thin rules, accent progress line |
| Full-screen viewer | Native `<dialog>` on petrol teal; arrow keys, swipe, Escape, focus restore |
| Category filtering | Toggle buttons with counts; categories come from the supplied photography |
| Editorial storytelling | Ivory and stone chapters with one teal feature, one idea each |
| Minimal navigation | Transparent over the hero (lettering follows day and night), ivory bar after it; champagne Enquire; current section underlined; full-screen menu on small screens |
| Restrained animation | Mask reveals and slight image scale; no splash screen, no scroll-jacking |

## Structure

    src/app/                  routes, layout, global tokens
    src/components/layout/    header, navigation, footer
    src/components/sections/  page sections
    src/components/gallery/   rail, filter, viewer
    src/components/ui/        buttons and other primitives
    src/components/motion/    GSAP client wrappers
    src/content/              typed, client-approved content
    src/hooks/  src/types/    shared hooks and types
    src/lib/                  fonts, site config, GSAP setup
    public/images/            approved images only

## Needed from the client

- Confirmed project name and logo
- Photography or renders with usage rights, categories and captions
- Location, configurations, areas, amenities and specifications
- Regulatory details to display (for example a RERA number, if it applies)
- Contact details and the Google Form
- Domain

## Cinematic gallery

`CinematicGallery` (ScrollTrigger progress, CSS sticky stage, controls) drives `cinema-helix.ts` (Three.js r186): the photographs in smoked-glass frames on a helix, with translucent ribbons inside it, loading nearby textures only and rendering only on change. The earlier composition (`cinema-engine.ts`) remains at `?gallery=classic`. Reduced motion, no WebGL, no JavaScript and context loss show every photograph as a plain list. At the client's request this section alone uses a second palette (charcoal, emerald glow, ivory, champagne gold), scoped under `.cinema` in `globals.css`.

## Amenities

The scroll-driven stage runs at every width: text beside the photograph from 1024px, above it below that, one amenity at a time, with no closing statement. Reduced motion and very short screens get the natural stack.

Typography only, at the client's request, so the gallery's photographs are not repeated. Six 11th-floor facilities (`src/content/amenities.ts`): Swimming Pool, Ladies Gym, Gents Gym, Party Lawn, Indoor Games and Multipurpose Room, each numbered with a line icon (`AmenityIcon`), closing on an 11th-floor band. Warm ivory with the project introduction's scoped palette.

## Location

A full-width schematic map (`LocationMap`, server-rendered SVG) with places from `src/content/location.ts`. Distances are straight-line, calculated from coordinates; only places within 5 km appear. Bearings are true and radius is compressed (r^0.65), with 1, 3 and 5 km rings on the same rule. Main roads are OpenStreetMap data (ODbL, attribution shown), rebuilt with `python scripts/build-location-roads.py <overpass.json>`. Below desktop width the pins are numbered with a key underneath. The project link is built from the supplied coordinates until the client's own share link replaces it.

## Hero sequence

Source: the final hero video `src/media/Creating_architectural_lighting_…_224c52b3.mp4` (1280 x 720, 24 fps, 8 s, 192 frames). `node scripts/extract-hero-frames.mjs` (needs ffmpeg) keeps the complete lossless sequence in `src/media/hero-source-frames/` (`src-0001.png` to `src-0192.png`) and writes 112 selected frames to `public/hero/` as WebP (`desktop/` 1280 x 720, about 16 MB; `mobile/` 854 x 480, about 7.5 MB; `frame-0001.webp` to `frame-0112.webp`). Frames are only selected and re-encoded: nothing is generated, cropped, zoomed or re-timed. The selection follows equal cumulative visual change between source frames (largest gap 4 source frames; first and last kept). Frame 1 is the evening start and frame 112 the night end. The earlier two-still composite (`scripts/build-hero-frames.py`, `hero-evening.png`, `hero-night.png`) and the older video (`Day_to_night_*.mp4`) are kept for reference and are no longer used.

`CinematicHero` pins a canvas and maps scroll to the frame; `src/lib/frame-sequence.ts` loads coarse-to-fine and keeps only nearby frames decoded. Reduced motion, data saver and no JavaScript get a still (night for reduced motion, evening otherwise). Hero lettering is dark on the evening sky and light from 50% of the scroll (`NIGHT_AT` = 0.47, where dark and light lettering have equal contrast on the new frames); the navigation is light throughout. Wide screens fill the viewport and lose at most about an inch at the bottom; portrait screens show the full width as a band. Nothing is stretched.

Phones and portrait tablets (below 1024px) anchor the same frames to the foot of the screen at one fixed size, hold the stage with CSS `sticky` (no GSAP pin, no pan or zoom), and set the lettering over the sky above the roofline.

Below 1024px the project introduction is text first (title, location, description) with an offset crop of the clubhouse, because the hero has just shown the towers. Desktop keeps the night view beside the panel.

CSS Modules do not work here: the Turbopack Tailwind rule matches `*.module.css` too.
