"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

interface RevealProps {
  children: React.ReactNode;
  /** `rise` fades text up; `mask` wipes imagery into view. */
  variant?: "rise" | "mask";
  className?: string;
}

export function Reveal({ children, variant = "rise", className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Never hide something the visitor can already see.
      if (element.getBoundingClientRect().top < window.innerHeight) return;

      gsap.from(element, {
        ...(variant === "mask"
          ? { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "power3.inOut" }
          : // Opacity only: `autoAlpha` would remove content from the tab order.
            { opacity: 0, y: 28, duration: 0.8, ease: "power2.out" }),
        scrollTrigger: { trigger: element, start: "top 85%", once: true },
      });
    });

    return () => mm.revert();
  }, [variant]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
