"use client";

import { useEffect } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

/**
 * Closing-shot motion: the night picture drifts slowly closer as the section
 * crosses the screen, and the text rises in once. Reverted on cleanup; the
 * section reads fully without it (reduced motion, no JavaScript).
 */
export function EnquiryMotion() {
  useEffect(() => {
    const root = document.getElementById("enquire");
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        root.querySelector(".enq-bg"),
        { scale: 1 },
        { scale: 1.14, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.from(root.querySelectorAll(".enq-rise"), {
        opacity: 0,
        y: 32,
        duration: 1,
        ease: "power3.out",
        stagger: 0.14,
        scrollTrigger: { trigger: root, start: "top 72%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
