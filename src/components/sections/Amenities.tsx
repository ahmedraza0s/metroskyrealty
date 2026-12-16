import Image from "next/image";
import { AmenitiesMotion } from "@/components/sections/AmenitiesMotion";
import { amenities, amenitiesIntro, amenityCategories } from "@/content/amenities";
import { galleryItems } from "@/content/gallery";

/** Shot sizes for the natural (stacked) layout; the first of a category is its feature. */
const spans: Record<number, readonly string[]> = {
  1: ["col-span-2"],
  2: ["col-span-2", "col-span-2"],
  3: ["col-span-2", "col-span-1", "col-span-1"],
};

/**
 * The 11th-floor experience. Markup is server-rendered as a natural, readable
 * stack; `AmenitiesMotion` turns it into a sticky, scroll-driven stage when
 * motion is allowed (see `.amen` rules in globals.css).
 */
export function Amenities() {
  const { eyebrow, heading, description, closing } = amenitiesIntro;
  let shotIndex = 0;

  return (
    <section id="amenities" aria-labelledby="amenities-title" className="amenities amen scroll-mt-18">
      <div className="amen-track">
        <div className="amen-stage">
          <header className="amen-intro">
            <p className="amen-eyebrow flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              {eyebrow}
            </p>
            <p aria-hidden="true" className="amen-giant font-display">
              <span className="amen-line">
                <span className="amen-solid">11TH</span>
              </span>
              <span className="amen-line">
                <span className="amen-outline">FLOOR</span>
              </span>
            </p>
            <div className="amen-lede">
              <h2 id="amenities-title" className="text-[2.5rem] leading-[1.05] tracking-[-0.01em] md:text-[3.25rem] lg:text-[3.75rem] xl:text-[4rem]">
                <span>{heading[0]}</span> <span className="italic text-accent-strong">{heading[1]}</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 lg:text-lg lg:leading-8">{description}</p>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.24em]">{closing}</p>
            </div>
          </header>

          <div className="amen-cats">
            {amenityCategories.map((category, categoryIndex) => (
              <article key={category.id} className="amen-cat" data-cat={categoryIndex} aria-labelledby={`amen-${category.id}`}>
                <div className="amen-info">
                  <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-strong">
                    <span className="tabular-nums">{String(categoryIndex + 1).padStart(2, "0")}</span>
                    <span aria-hidden="true" className="h-px w-8 bg-accent" />
                    <span>{amenitiesIntro.floor} floor</span>
                  </p>
                  <h3 id={`amen-${category.id}`} className="mt-3 text-3xl leading-[1.08] sm:text-4xl lg:text-[clamp(2.25rem,3.4vw,3.75rem)]">
                    {category.title}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-7 lg:max-w-lg lg:text-lg lg:leading-8">{category.description}</p>
                  <ul className="amen-feats mt-6 max-w-sm border-t border-accent/60">
                    {category.features.map((feature) => (
                      <li key={feature.amenityId} className="amen-feat border-b border-accent/60 py-3 font-display text-[1.1875rem] leading-snug sm:text-2xl lg:text-[1.625rem]">
                        {amenities.find((entry) => entry.id === feature.amenityId)?.title}
                      </li>
                    ))}
                  </ul>
                  {/* Narrow stage only: one amenity at a time, in step with its photograph (the captions below carry it for screen readers). */}
                  <div aria-hidden="true" className="amen-states">
                    {category.features.map((feature) => (
                      <div key={feature.amenityId} className="amen-state">
                        <p className="font-display text-[2rem] italic leading-tight text-accent-strong sm:text-[2.5rem]">
                          {amenities.find((entry) => entry.id === feature.amenityId)?.title}
                        </p>
                        <p className="mt-1 text-sm leading-snug sm:text-base">{feature.caption}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="amen-shots grid grid-cols-2 gap-3 sm:gap-4">
                  {category.features.map((feature, index) => {
                    const photo = galleryItems.find((entry) => entry.id === feature.galleryId);
                    const title = amenities.find((entry) => entry.id === feature.amenityId)?.title;
                    if (!photo?.image || !title) return null;
                    const current = shotIndex++;
                    return (
                      <figure
                        key={feature.amenityId}
                        data-shot={current}
                        className={`amen-shot group relative overflow-hidden ${spans[category.features.length][index]} ${index === 0 ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[4/5] sm:aspect-[4/3]"}`}
                      >
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          fill
                          // On narrow screens a cover crop needs a wider file than the frame; the last one also fills the stage.
                          sizes={`(min-width: 64rem) 60vw, ${current === 5 ? "250vw" : "180vw"}`}
                          placeholder="blur"
                          className="amen-img object-cover"
                        />
                        <figcaption data-tone="dark" className="amen-cap absolute inset-x-0 bottom-0 px-4 pb-4 pt-16 text-page sm:px-5">
                          <span className="block font-display text-xl leading-tight sm:text-2xl">{title}</span>
                          <span aria-hidden="true" className="mt-2 block h-px w-8 bg-highlight" />
                          <span className="mt-2 block text-xs leading-snug sm:text-sm">{feature.caption}</span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>

          <div data-tone="dark" className="amen-close">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-strong">{amenitiesIntro.eyebrow}</p>
            <p className="mt-3 font-display text-4xl leading-[1.05] text-page sm:text-5xl lg:text-7xl">{amenitiesIntro.closingLine}</p>
          </div>

          <nav aria-label="Amenity categories" className="amen-nav">
            {amenityCategories.map((category, index) => (
              <button key={category.id} type="button" data-go={index} className="amen-navbtn">
                <span className="tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span className="amen-navtitle">{category.title}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
      <AmenitiesMotion />
    </section>
  );
}
