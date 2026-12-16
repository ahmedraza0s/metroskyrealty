"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { navLinks, siteConfig } from "@/lib/site";

const buttonClass = "min-h-11 min-w-11 text-xs font-bold uppercase tracking-[0.12em] sm:text-sm sm:tracking-[0.16em]";

export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const lockRef = useRef<() => void>(undefined);

  useEffect(() => {
    const dialog = ref.current;
    // A modal left open on a wide screen would block the desktop navigation.
    const wide = window.matchMedia("(min-width: 64rem)");
    const closeIfWide = () => {
      if (wide.matches) dialog?.close();
    };
    // The page behind a modal must not scroll; undone whenever the menu closes.
    const root = document.documentElement;
    const lock = () => {
      root.style.overflow = "hidden";
    };
    const unlock = () => {
      root.style.overflow = "";
    };
    wide.addEventListener("change", closeIfWide);
    dialog?.addEventListener("close", unlock);
    dialog?.addEventListener("cancel", unlock);
    lockRef.current = lock;
    return () => {
      wide.removeEventListener("change", closeIfWide);
      dialog?.removeEventListener("close", unlock);
      dialog?.removeEventListener("cancel", unlock);
      dialog?.close();
      unlock();
    };
  }, []);

  return (
    <div className="lg:hidden">
      <button type="button" aria-haspopup="dialog" onClick={() => {
          ref.current?.showModal();
          lockRef.current?.();
        }} className={`header-ink ${buttonClass}`}>
        Menu
      </button>
      <dialog
        ref={ref}
        aria-label="Site menu"
        data-tone="dark"
        className="site-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-y-auto bg-ink px-5 text-page open:flex sm:px-8"
      >
        <div className="flex min-h-18 items-center justify-between">
          <span aria-label={siteConfig.name} className="font-display text-2xl leading-none">
            {siteConfig.shortName}
            <span className="mt-1 block font-sans text-[0.5625rem] font-semibold uppercase tracking-[0.18em]">{siteConfig.byline}</span>
          </span>
          <button type="button" onClick={() => ref.current?.close()} className={buttonClass}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="py-8">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href} className="border-b border-line/30">
                <Link href={link.href} onClick={() => ref.current?.close()} className="flex items-center justify-between py-4 font-display text-3xl transition-colors hover:text-highlight active:text-highlight">
                  {link.label}
                  {link.href === "/enquire" && (
                    <span aria-hidden="true" className="text-highlight">
                      →
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </div>
  );
}
