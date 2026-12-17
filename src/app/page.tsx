import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { IntroOpening } from "@/components/intro/IntroOpening";
import { HashScroll } from "@/components/layout/HashScroll";
import { Amenities } from "@/components/sections/Amenities";
import { CinematicHero } from "@/components/sections/CinematicHero";
import { EnquiryCta } from "@/components/sections/EnquiryCta";
import { GallerySection } from "@/components/sections/GallerySection";
import { Introduction } from "@/components/sections/Introduction";
import { Location } from "@/components/sections/Location";

export default function Home() {
  return (
    <>
      <IntroOpening />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-5 focus:py-3 focus:text-page"
      >
        Skip to content
      </a>
      <Header />
      <div id="top" />
      <main id="main" tabIndex={-1}>
        <CinematicHero />
        <Introduction />
        <GallerySection />
        <Amenities />
        <Location />
        <EnquiryCta />
      </main>
      <Footer />
      <HashScroll />
    </>
  );
}
