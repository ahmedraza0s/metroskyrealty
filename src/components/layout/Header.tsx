import Image from "next/image";
import Link from "next/link";
import { navLinks, siteConfig } from "@/lib/site";
import { HeaderShell } from "./HeaderShell";
import { MobileMenu } from "./MobileMenu";

const enquireHref = "/enquire";

export function Header({ current }: { current?: "enquire" }) {
  return (
    // Only the homepage has a hero for the bar to lie over.
    <HeaderShell solid={current !== undefined}>
      <div className="header-bar mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-5 max-[359px]:px-3 sm:px-8 xl:px-12">
        <Link href="/#top" aria-label={siteConfig.name} className="header-logo flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3.5">
          {/* The supplied emerald and gold emblem, at its own proportion. */}
          <Image
            src="/images/brand/metro-sky-emblem-emerald.png"
            alt=""
            width={1075}
            height={668}
            sizes="3.5rem"
            quality={90}
            loading="eager"
            className="header-emblem h-[2.3rem] w-auto min-[390px]:h-[2.6rem] sm:h-[3.35rem]"
          />
          <span className="header-ink flex flex-col justify-center pt-0.5">
            <span className="font-display text-nowrap text-[1.0625rem] leading-none min-[375px]:text-[1.125rem] min-[390px]:text-[1.1875rem] sm:text-[1.4rem] xl:text-[1.5rem]">{siteConfig.shortName}</span>
            <span className="mt-0.5 font-sans text-[0.5rem] font-bold uppercase tracking-[0.14em] sm:text-[0.5625rem] sm:tracking-[0.22em]">
              {siteConfig.byline}
            </span>
          </span>
        </Link>
        <nav aria-label="Primary" className="ml-auto hidden lg:block">
          <ul className="flex gap-5 xl:gap-7">
            {navLinks.filter((link) => link.href !== enquireHref).map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="header-ink nav-link flex min-h-11 items-center text-nowrap font-display text-nav font-medium active:opacity-70"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-4 lg:ml-3 lg:border-l lg:border-highlight/70 lg:pl-5 xl:ml-5 xl:pl-7">
          {/* A 44px touch target around a slimmer visible label. */}
          <Link href={enquireHref} aria-current={current === "enquire" ? "page" : undefined} className="header-enquire flex min-h-11 items-center">
            <span className="header-cta flex h-10 items-center gap-2.5 px-3.5 text-cta font-bold uppercase tracking-[0.14em] max-[359px]:px-3 max-[359px]:tracking-[0.1em] sm:px-5 sm:tracking-[0.16em]">
              Enquire
              <span aria-hidden="true" className="header-cta-arrow hidden text-sm sm:inline tracking-normal">
                →
              </span>
            </span>
          </Link>
          <MobileMenu />
        </div>
      </div>
    </HeaderShell>
  );
}
