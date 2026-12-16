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
      <main id="enquiry-main" tabIndex={-1} className="project grid pt-20 lg:grid-cols-[6fr_5fr]">
        <div className="relative min-h-64 overflow-hidden sm:min-h-80 lg:min-h-[46rem]">
          <Image
            src={towersAtNight}
            alt={enquiryCopy.imageAlt}
            fill
            sizes="(min-width: 64rem) 100vw, 180vw"
            quality={90}
            loading="eager"
            placeholder="blur"
            className="object-cover object-[72%_50%]"
          />
          <p className="absolute bottom-3 right-3 bg-night/75 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-page">
            {heroCopy.disclaimer}
          </p>
        </div>
        <div className="flex items-center px-5 py-12 sm:px-8 lg:px-14 lg:py-16">
          <div className="mx-auto w-full max-w-md">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
              <span aria-hidden="true" className="h-px w-10 bg-highlight" />
              {enquiryCopy.eyebrow}
            </p>
            <h1 className="mt-4 text-4xl leading-[1.06] tracking-[-0.01em] md:text-5xl">Enquire about {siteConfig.name}</h1>
            <p className="mt-4 text-base leading-7">{enquiryCopy.supporting}</p>
            <EnquiryForm />
          </div>
        </div>
      </main>
      <Footer topHref="#enquiry-main" />
    </>
  );
}
