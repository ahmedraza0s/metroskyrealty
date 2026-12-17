"use client";

import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

const WIDE = "(min-width: 64rem)";
/** Phones and tablets, unless the screen is too short (landscape) to hold text above a photograph. */
const NARROW = "(max-width: 63.99rem) and (min-height: 33rem)";

/**
 * Turns the server-rendered Amenities stack into a sticky, scroll-driven stage
 * when motion is allowed: text beside the photograph on wide screens, above it
 * on narrow ones, with the same timeline. Progress only reads the scroll: CSS
 * `sticky` holds the stage, so nothing hijacks it. Everything is reverted on
 * cleanup, and the natural stack comes back (short screens, reduced motion).
 */
export function AmenitiesMotion() {
  useEffect(() => {
    const root = document.getElementById("amenities");
    const track = root?.querySelector<HTMLElement>(".amen-track");
    if (!root || !track) return;

    const mm = gsap.matchMedia();
    mm.add({ wide: `${MOTION_OK} and ${WIDE}`, narrow: `${MOTION_OK} and ${NARROW}` }, (context) => {
      const narrow = Boolean(context.conditions?.narrow);
      root.dataset.cine = "on";
      const all = <T extends Element>(selector: string) => gsap.utils.toArray<T>(selector, root);

      const intro = root.querySelector<HTMLElement>(".amen-intro");
      const lede = root.querySelector<HTMLElement>(".amen-lede");
      const cats = root.querySelector<HTMLElement>(".amen-cats");
      const giant = all<HTMLElement>(".amen-giant .amen-line > span");
      const introText = all<HTMLElement>(".amen-eyebrow, .amen-lede");
      const infos = all<HTMLElement>(".amen-info");
      const wraps = all<HTMLElement>(".amen-shots");
      const shots = all<HTMLElement>(".amen-shot");
      const imgs = all<HTMLElement>(".amen-shot .amen-img");
      const caps = all<HTMLElement>(".amen-shot .amen-cap");
      const feats = all<HTMLElement>(".amen-feat");
      const states = all<HTMLElement>(".amen-state");
      const close = root.querySelector<HTMLElement>(".amen-close");
      const nav = root.querySelector<HTMLElement>(".amen-nav");
      const buttons = all<HTMLButtonElement>(".amen-navbtn");
      if (!intro || !close || !nav || shots.length === 0) return;

      const catOf = (index: number) => Number(shots[index].closest<HTMLElement>(".amen-cat")?.dataset.cat ?? 0);

      gsap.set(infos, { opacity: 0, y: 36 });
      gsap.set(shots, { opacity: 0 });
      gsap.set(shots[0], { opacity: 1, clipPath: "inset(0% 0% 0% 100%)" });
      gsap.set(imgs, { scale: 1.14 });
      gsap.set(feats, { opacity: 0.4 });
      gsap.set(states.slice(1), { opacity: 0, y: 28 });
      gsap.set([close, nav], { opacity: 0 });

      // A one-off rise of the oversized lettering as the section arrives. Narrow screens fade
      // it in whole: scrolling quickly, a rise from the mask showed it cut in half.
      gsap.from(giant, {
        ...(narrow ? { opacity: 0 } : { yPercent: 110 }),
        duration: 1.3,
        ease: "power4.out",
        stagger: 0.14,
        scrollTrigger: { trigger: track, start: "top 75%", once: true },
      });
      gsap.from(introText, {
        opacity: 0,
        y: 24,
        duration: 1,
        delay: 0.4,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: { trigger: track, start: "top 75%", once: true },
      });

      const ENTER = 1;
      const FIRST = 2.2;
      const STEP = 1.3;
      const FADE = 0.5;
      const catStart: number[] = [ENTER];

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: () => paint(tl.time()),
        scrollTrigger: {
          trigger: track,
          start: "top 4.5rem",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // Intro holds, the lettering drifting slightly, then gives way to the first category.
      tl.to(giant, { scale: narrow ? 1 : 1.04, duration: ENTER }, 0);
      if (narrow && cats && lede) {
        // One column: the category follows straight under the intro and both move up
        // together, so they never overlap and the screen is never empty.
        const distance = () => lede.offsetTop + lede.offsetHeight + 40;
        const push = { duration: 0.9, ease: "power1.inOut" };
        gsap.set(infos[0], { opacity: 1, y: 0 });
        gsap.set(shots[0], { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(cats, { autoAlpha: 0 });
        tl.to(cats, { autoAlpha: 1, duration: 0.15 }, ENTER);
        tl.fromTo(cats, { y: distance }, { y: 0, immediateRender: false, ...push }, ENTER);
        tl.to(intro, { y: () => -distance(), ...push }, ENTER);
        tl.to(intro, { autoAlpha: 0, duration: 0.2 }, ENTER + 0.7);
      } else {
        tl.to(intro, { opacity: 0, y: -50, duration: 0.8 }, ENTER);
        tl.to(shots[0], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power2.inOut" }, ENTER + 0.1);
        tl.to(infos[0], { opacity: 1, y: 0, duration: 0.8 }, ENTER + 0.3);
      }
      tl.to(feats[0], { opacity: 1, duration: 0.4 }, ENTER + 0.5);
      tl.to(nav, { opacity: 1, duration: 0.5 }, ENTER + 0.6);

      shots.forEach((_, index) => {
        const from = index === 0 ? ENTER + 0.1 : FIRST + index * STEP - FADE;
        tl.fromTo(imgs[index], { scale: 1.14 }, { scale: 1, duration: STEP + FADE + 0.3 }, from);

        const next = index + 1;
        if (next >= shots.length) return;
        const at = FIRST + next * STEP - FADE;
        tl.to(shots[index], { opacity: 0, duration: FADE }, at);
        tl.to(shots[next], { opacity: 1, duration: FADE }, at);
        tl.to(feats[index], { opacity: 0.4, duration: 0.4 }, at);
        tl.to(feats[next], { opacity: 1, duration: 0.4 }, at);
        // Name and description leave before the next pair rises, so they never overlap.
        tl.to(states[index], { opacity: 0, y: -28, duration: FADE * 0.6 }, at);
        tl.to(states[next], { opacity: 1, y: 0, duration: FADE * 0.6 }, at + FADE * 0.5);
        if (catOf(index) !== catOf(next)) {
          tl.to(infos[catOf(index)], { opacity: 0, y: -30, duration: 0.4 }, at);
          tl.to(infos[catOf(next)], { opacity: 1, y: 0, duration: 0.5 }, at + 0.3);
          catStart[catOf(next)] = at;
        }
      });

      // Close (wide screens): the last photograph opens to fill the stage and the statement
      // settles over it. Narrow screens hold the last amenity, then scroll on to Location.
      const end = FIRST + shots.length * STEP - FADE;
      const last = shots.length - 1;
      if (narrow) {
        tl.to({}, { duration: 0.6 }, end);
      } else {
        tl.to(infos[catOf(last)], { opacity: 0, y: -30, duration: 0.5 }, end);
        tl.to(nav, { opacity: 0, duration: 0.4 }, end);
        tl.to(caps[last], { opacity: 0, duration: 0.4 }, end);
        tl.to(wraps[catOf(last)], { top: 0, bottom: 0, left: 0, duration: 1.1, ease: "power2.inOut" }, end);
        tl.to(imgs[last], { scale: 1.08, duration: 1.4 }, end);
        tl.to(close, { opacity: 1, duration: 0.9 }, end + 0.3);
        tl.to({}, { duration: 0.8 }, end + 1.4);
      }

      const paint = (time: number) => {
        const active = catStart.reduce((found, start, index) => (time >= start - 0.3 ? index : found), -1);
        buttons.forEach((button, index) => {
          if (index === active) button.setAttribute("aria-current", "true");
          else button.removeAttribute("aria-current");
        });
      };

      const goTo = (index: number) => {
        const trigger = tl.scrollTrigger;
        if (!trigger) return;
        const at = (catStart[index] + FADE + 0.4) / tl.duration();
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * at, behavior: "smooth" });
      };
      const handlers = buttons.map((button, index) => {
        const handler = () => goTo(index);
        button.addEventListener("click", handler);
        return handler;
      });

      ScrollTrigger.refresh();

      return () => {
        buttons.forEach((button, index) => button.removeEventListener("click", handlers[index]));
        buttons.forEach((button) => button.removeAttribute("aria-current"));
        delete root.dataset.cine;
      };
    });

    return () => {
      mm.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return null;
}
