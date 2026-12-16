"use client";

import { useEffect } from "react";

/**
 * Lands on the section named in the URL. The browser jumps there before the
 * pinned hero and the gallery have added their scroll distance, so the jump is
 * repeated once they have. Render after those sections: effects run in order.
 */
export function HashScroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    let frame = 0;
    const jump = () => {
      frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
    };
    if (document.readyState === "complete") jump();
    else window.addEventListener("load", jump, { once: true });
    return () => {
      window.removeEventListener("load", jump);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
