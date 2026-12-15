<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Phoenix Towers by Metro Sky: project rules

Premium real-estate website for Phoenix Towers by Metro Sky (the official name; the earlier temporary name is retired and must not appear anywhere). Read the name from `src/lib/site.ts`, never hard-code it. The domain is not confirmed: keep it configurable through `NEXT_PUBLIC_SITE_URL`. Direction and decisions: `docs/PROJECT_SPEC.md`.

## Hard limits

- Frontend only. No backend, API routes, route handlers, Server Actions, database (including MongoDB) or server-side enquiry storage.
- Enquiries will go through Google Forms, integrated later.
- Never invent property details: amenities, addresses, prices, areas, specifications, approvals or dates. If content is missing, ask.
- No placeholder property images (stock, generated or hotlinked) without approval.
- The reference site informs interaction patterns only. Never copy its code, text, images, colours, branding or specifications.
- Keep installed versions. Do not downgrade or replace dependencies; ask before adding one.

## Code

- Strict TypeScript, no `any`. Import with `@/*`.
- Server Components by default; add `"use client"` to the smallest leaf that needs it.
- React Compiler is on: no `useMemo`, `useCallback` or `memo` without a measured reason.
- `cacheComponents` is on: hidden routes stay mounted and their effects are cleaned up and re-run, so every effect must be reversible.
- Content lives in typed data in `src/content/`, not inside components.

## Design and accessibility

- Mobile-first. Semantic HTML, one `h1` per page, visible focus, 44px touch targets, WCAG AA contrast.
- Use the tokens in `src/app/globals.css`; no raw hex values in components.
- Use the semantic tokens (`page`, `surface`, `ink`, `ink-muted`, `line`, `accent`, `accent-strong`, `highlight`), not base palette names. No colours or gradients outside the palette: Warm Ivory #F5EFE3, Deep Emerald #173F38, Burnt Terracotta #B96F50, Champagne Gold #C6A15B, Slate Blue #8494A0, Charcoal #343B38, Warm Sand #D9C5AA, Soft Sage #A8B5A0 and Blush Beige #F0D8C5. Green is one brand colour, not the colour of every section; each section has its own combination (see `docs/PROJECT_SPEC.md`).
- `line`, `accent` and `highlight` (champagne gold) are never text colours on light surfaces; small lettering on light uses `accent-strong` (terracotta, darkened for AA). On dark surfaces the accents stay gold.
- Keep the site predominantly light. Dark surfaces: the gallery and footer are charcoal, the enquiry section and mobile menu deep emerald; mark each `data-tone="dark"`.
- Every gallery control works by keyboard and has an accessible name. Dialogs trap and restore focus.

## Hero

Content: eyebrow, `h1` (last word italic), tagline (temporary copy in `src/content/hero.ts`, pending client review), a small "Scroll to explore" cue, an "Artist’s impression" label on the picture (keep it) and the scroll-driven building. Layout follows the user's reference image (`public/Phoenix Towers Sunset Hero.png`); the frames come from `scripts/build-hero-frames.py`. No buttons or CTAs. The navbar is transparent over the hero and warm ivory after it, with a dark emerald Enquire button and an underline on the current section.

On wide screens the frame fills the hero with no side bands and loses at most about an inch (96px) at the bottom; on portrait screens it spans the full width. Never stretch it.

## Motion

- GSAP only where it improves the experience; prefer CSS for hovers and simple fades.
- Import from `@/lib/gsap`. Create tweens inside `gsap.matchMedia()` or `gsap.context()` and `revert()` them in the effect cleanup.
- Respect `prefers-reduced-motion`. Content must be visible without JavaScript or animation.
- No scroll-jacking.

## Images

- Use `next/image` with `sizes` and meaningful `alt` text.
- `priority` is deprecated in Next 16: use `loading="eager"` or `fetchPriority="high"` for the hero.
- New `quality` values must be listed in `images.qualities`.

## Before finishing

Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
