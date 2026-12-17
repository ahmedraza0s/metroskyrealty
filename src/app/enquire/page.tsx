import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { enquiryCopy } from "@/content/enquiry";
import { heroCopy } from "@/content/hero";
import { siteConfig } from "@/lib/site";
import towersAtNight from "@/media/hero-night.png";

export const metadata: Metadata = {
  title: `Enquire | ${siteConfig.name}`,
  description: `Enquire about ${siteConfig.name}.`,
};

export default function EnquirePage() {
  return (
    <>
      <a
        href="#enquiry-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-5 focus:py-3 focus:text-page"
      >
        Skip to content
      </a>
      <Header current="enquire" />
      <main id="enquiry-main" tabIndex={-1} className="project grid pt-20 lg:min-h-svh lg:grid-cols-[9fr_11fr]">
        <div className="relative h-44 overflow-hidden sm:h-60 lg:h-auto lg:min-h-[34rem]">
          <Image
            src={towersAtNight}
            alt={enquiryCopy.imageAlt}
            fill
            sizes="(min-width: 64rem) 45vw, 100vw"
            quality={90}
            loading="eager"
            placeholder="blur"
            className="object-cover object-[72%_50%]"
          />
          <p className="absolute bottom-3 right-3 bg-night/75 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-page">
            {heroCopy.disclaimer}
          </p>
        </div>
        <div className="flex items-center px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-8 xl:px-16">
          <div className="mx-auto w-full max-w-xl">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
              <span aria-hidden="true" className="h-px w-10 bg-highlight" />
              {enquiryCopy.eyebrow}
            </p>
            <h1 className="mt-3 text-[2rem] leading-[1.08] tracking-[-0.01em] sm:text-[2.5rem] lg:text-[2.625rem]">{enquiryCopy.heading}</h1>
            <p className="mt-3 text-base leading-7 lg:mt-2">{enquiryCopy.supporting}</p>
            <EnquiryForm />
          </div>
        </div>
      </main>
      <Footer topHref="#enquiry-main" />
    </>
  );
}
