"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Transparent while the hero is behind it, a compact warm surface afterwards.
 * Day and night lettering is handled in CSS from the hero's own state.
 */
export function HeaderShell({ children, solid = false }: { children: React.ReactNode; solid?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const header = ref.current;
    const hero = document.querySelector(".hero-stage");
    if (solid || !header || !hero) return;
    // An observer, so nothing runs on each scroll frame of the hero animation.
    const observer = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: `-${header.offsetHeight}px 0px 0px 0px`,
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [solid]);

  // Underlines the link for whichever part of the page is in view.
  useEffect(() => {
    if (solid) return;
    const links = Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>("a.nav-link") ?? []);
    const targets = new Map<Element, string>();
    const hero = document.querySelector(".hero-stage")?.closest("section");
    if (hero) targets.set(hero, "#top");
    for (const hash of [...links.map((link) => link.hash), "#enquire"]) {
      const section = hash === "#top" ? null : document.querySelector(hash);
      if (section) targets.set(section, hash);
    }

    // A thin band across the upper middle of the screen decides.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of links) {
            if (link.hash === targets.get(entry.target)) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const target of targets.keys()) observer.observe(target);

    return () => {
      observer.disconnect();
      for (const link of links) link.removeAttribute("aria-current");
    };
  }, [solid]);

  return (
    <header ref={ref} data-state={!solid && overHero ? "hero" : "solid"} className="site-header fixed inset-x-0 top-0 z-40">
      {children}
    </header>
  );
}
