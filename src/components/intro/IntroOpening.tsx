"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

const WORDS = ["METRO", "SKY"] as const;
/** Keys that mean "move on". */
const LEAVE_KEYS = new Set(["ArrowDown", "PageDown", "End", " ", "Escape"]);

/**
 * The brand opening shown on every full page load, before the building hero:
 * a dark architectural hall comes up out of black, the silver emblem is revealed,
 * then METRO SKY and PRESENTS. It stays until the visitor scrolls down or chooses
 * Skip, then the shot pushes forward through the glass and dissolves into the hero,
 * which is already in place underneath. Nothing is stored and nothing times out.
 * The head script (IntroBoot) marks the page before the first paint.
 */
export function IntroOpening() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  // Whether this page view still owes the visitor an opening. A ref, so a development re-mount keeps it.
  const pending = useRef<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const html = document.documentElement;
    if (pending.current === null) pending.current = html.hasAttribute("data-intro");
    if (!root || !pending.current) return;
    html.setAttribute("data-intro", "");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behind = [document.getElementById("main"), document.querySelector(".site-header")];
    for (const element of behind) element?.setAttribute("inert", "");

    const cleanups: (() => void)[] = [];
    let leaving = false;
    let lastWheel = 0;
    let stopGuard: (() => void) | null = null;
    let finished = false;
    let intro: gsap.core.Timeline | null = null;
    let outro: gsap.core.Timeline | null = null;

    const release = () => {
      for (const element of behind) element?.removeAttribute("inert");
    };

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      /** One continuous shot: the lettering lifts away, the camera pushes through the glass, the hero shows beneath. */
      const leave = () => {
        if (leaving) return;
        leaving = true;
        intro?.pause();
        release();
        const finish = () => {
          finished = true;
          pending.current = false;
          // The page scrolls normally from here on, once the gesture that started the opening's exit
          // (a trackpad's trailing momentum) has died away, so it cannot race through the building's lighting.
          for (const undo of cleanups) undo();
          const until = performance.now() + 1500;
          const guard = (event: WheelEvent) => {
            const now = performance.now();
            if (now < until && now - lastWheel < 140 && event.cancelable) event.preventDefault();
            else stopGuard?.();
            lastWheel = now;
          };
          window.addEventListener("wheel", guard, { passive: false });
          stopGuard = () => {
            window.removeEventListener("wheel", guard);
            stopGuard = null;
          };
          window.setTimeout(() => stopGuard?.(), 1500);
          html.removeAttribute("data-intro");
          setDone(true);
        };
        if (reduced) {
          html.setAttribute("data-intro", "leaving");
          gsap.to(root, { opacity: 0, duration: 0.4, ease: "power1.out", onComplete: finish });
          return;
        }
        outro = gsap
          .timeline({ onComplete: finish })
          .to(q(".intro-skip"), { opacity: 0, duration: 0.3 }, 0)
          .to(q(".intro-presents"), { opacity: 0, y: -10, duration: 0.5, ease: "power2.in" }, 0)
          .to(q(".intro-letter"), { opacity: 0, y: -26, duration: 0.7, stagger: 0.03, ease: "power2.in" }, 0.05)
          .to(q(".intro-emblem"), { scale: 1.16, opacity: 0, duration: 1.3, ease: "power2.in" }, 0.2)
          // The hero beneath wakes just as the hall starts to give way.
          .call(() => html.setAttribute("data-intro", "leaving"), undefined, 0.5)
          .to(q(".intro-bg"), { scale: 1.3, duration: 2, ease: "power2.in" }, 0.1)
          .to(root, { opacity: 0, duration: 1.3, ease: "power1.inOut" }, 0.9);
      };

      // The first gestures downward move on; while the opening is up the page does not scroll beneath it.
      const onWheel = (event: WheelEvent) => {
        lastWheel = performance.now();
        if (event.cancelable) event.preventDefault();
        if (event.deltaY > 0) leave();
      };
      const onTouch = (event: TouchEvent) => {
        if (event.cancelable) event.preventDefault();
        leave();
      };
      const onKey = (event: KeyboardEvent) => {
        if (!LEAVE_KEYS.has(event.key)) return;
        if (event.key !== "Escape" && event.target === document.body) event.preventDefault();
        leave();
      };
      const skip = root.querySelector<HTMLButtonElement>(".intro-skip");
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchmove", onTouch, { passive: false });
      window.addEventListener("keydown", onKey);
      skip?.addEventListener("click", leave);
      cleanups.push(() => {
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("keydown", onKey);
        skip?.removeEventListener("click", leave);
      });

      if (reduced) {
        gsap.set([q(".intro-bg"), q(".intro-emblem"), q(".intro-letter"), q(".intro-presents"), q(".intro-skip")], { opacity: 1 });
        gsap.set(q(".intro-rule"), { scaleX: 1 });
        return;
      }

      intro = gsap
        .timeline()
        // 1. The environment comes up out of black, with a slow push in.
        .to(q(".intro-bg"), { opacity: 1, duration: 3.2, ease: "power1.inOut" }, 0.3)
        .fromTo(q(".intro-bg"), { scale: 1.07 }, { scale: 1, duration: 14, ease: "power2.out" }, 0.3)
        .to(q(".intro-sheen"), { opacity: 1, duration: 3, ease: "power1.out" }, 1.2)
        .to(q(".intro-skip"), { opacity: 1, duration: 0.8, ease: "power1.out" }, 1.6)
        // 2. The silver emblem is brought into focus, with a single light sweep.
        .fromTo(q(".intro-emblem"), { opacity: 0, scale: 0.92, filter: "blur(6px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.8, ease: "power2.out" }, 3.2)
        .fromTo(q(".intro-emblem-sheen"), { "--sweep": "5%" }, { "--sweep": "95%", duration: 1.8, ease: "sine.inOut" }, 4.4)
        // 3. METRO SKY, then PRESENTS.
        .fromTo(q(".intro-letter"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 5.2)
        .fromTo(q(".intro-presents"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 6.6)
        .fromTo(q(".intro-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.out" }, 6.6);
    }, root);

    return () => {
      for (const undo of cleanups) undo();
      stopGuard?.();
      intro?.kill();
      outro?.kill();
      ctx.revert();
      release();
      if (!finished) html.removeAttribute("data-intro");
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="intro" role="region" aria-label="Opening: Metro Sky presents" data-tone="dark">
      <div className="intro-bg" aria-hidden="true">
        <Image
          className="intro-bg-img"
          src="/images/intro/metro-sky-intro-background.jpg"
          alt=""
          fill
          sizes="(max-aspect-ratio: 1/1) 290vw, 115vw"
          quality={90}
          loading="eager"
          fetchPriority="high"
        />
        <Image
          className="intro-bg-img intro-bg-img--right"
          src="/images/intro/metro-sky-intro-background.jpg"
          alt=""
          fill
          sizes="(max-aspect-ratio: 1/1) 290vw, 115vw"
          quality={90}
          loading="eager"
        />
      </div>
      <div className="intro-sheen" aria-hidden="true" />
      <div className="intro-sheen" data-side="right" aria-hidden="true" />
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-lockup">
        <div className="intro-emblem">
          <Image
            src="/images/intro/metro-sky-emblem-silver.png"
            alt="Metro Sky emblem"
            width={1109}
            height={698}
            sizes="(max-aspect-ratio: 1/1) 64vw, 28vw"
            quality={90}
            loading="eager"
          />
          <span className="intro-emblem-sheen" aria-hidden="true" />
        </div>
        <p className="intro-name">
          <span className="sr-only">Metro Sky</span>
          {WORDS.map((word) => (
            <span key={word} className="intro-word" aria-hidden="true">
              {word.split("").map((letter, index) => (
                <span key={index} className="intro-letter">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p className="intro-presents">
          <span className="intro-rule" aria-hidden="true" />
          <span>Presents</span>
          <span className="intro-rule" aria-hidden="true" />
        </p>
      </div>
      <button type="button" className="intro-skip">
        Skip intro
      </button>
    </div>
  );
}
