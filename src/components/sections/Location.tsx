import { GroupIcon } from "@/components/location/GroupIcon";
import { LocationMap } from "@/components/location/LocationMap";
import { Reveal } from "@/components/motion/Reveal";
import { groupedNearby, locationDescription, locationIntro, placeUrl, projectMapsUrl } from "@/content/location";
import { siteConfig } from "@/lib/site";

export function Location() {
  const { eyebrow, heading, area } = locationIntro;

  return (
    <section id="location" aria-labelledby="location-title" className="location scroll-mt-18 overflow-hidden py-14 lg:py-20">
      <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12">
        <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <Reveal className="flex min-w-0 max-w-2xl flex-col lg:max-w-none">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
              <span aria-hidden="true" className="h-px w-10 bg-highlight" />
              {eyebrow}
            </p>
            <h2 id="location-title" className="loc-title mt-4 text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.015em] lg:text-[3.5rem]">
              {heading[0]} <em className="italic">{heading[1]}</em>
            </h2>
            <p className="mt-4 text-[1.0625rem] leading-7 lg:mt-3 lg:text-[0.9375rem] lg:leading-[1.65]">
              {locationDescription(siteConfig.shortName)} <span className="font-semibold">{area}.</span>
            </p>

            {/* Native disclosure; the shared name keeps one category open at a time. */}
            <div className="mt-6 border-t border-highlight/60 lg:mt-5">
              {groupedNearby.map((group, index) => (
                <details key={group.id} name="location-group" data-group={group.id} open={index === 0} className="loc-group">
                  <summary className="flex min-h-16 cursor-pointer items-center gap-4 py-3 lg:min-h-14 lg:py-2">
                    <span aria-hidden="true" data-group={group.id} className="loc-chip grid size-9 shrink-0 place-items-center rounded-lg">
                      <GroupIcon id={group.id} className="size-5" />
                    </span>
                    <span className="loc-label font-display text-[1.4rem] font-bold">{group.label}</span>
                    <span className="text-[0.8125rem] font-medium tabular-nums text-ink/70">
                      {group.items.length} {group.items.length === 1 ? "place" : "places"}
                    </span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="loc-chevron ml-auto size-5 shrink-0">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <ul className="pb-2 pl-[3.25rem]">
                    {group.items.map((place) => (
                      <li key={place.id}>
                        <a href={placeUrl(place)} target="_blank" rel="noopener noreferrer" className="loc-row flex min-h-11 items-center gap-3 py-1.5 text-[0.9375rem] leading-snug">
                          <span className="loc-name min-w-0 flex-1">{place.name}</span>
                          <span className="loc-km shrink-0 rounded-full px-3 py-1 text-[0.8125rem] font-bold tabular-nums">{place.km.toFixed(1)} km</span>
                          <span className="sr-only">, open in Google Maps (new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>

            <div className="mt-7 lg:mt-auto lg:pt-5">
                          <a href={projectMapsUrl} target="_blank" rel="noopener noreferrer" className="loc-cta inline-flex w-fit min-h-13 items-center gap-3 px-6 text-[0.8125rem] font-bold uppercase tracking-[0.18em]">
              Directions
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens Google Maps in a new tab)</span>
            </a>
            </div>
          </Reveal>

          <div className="min-w-0">
            <LocationMap />
          </div>
        </div>
      </div>
    </section>
  );
}
