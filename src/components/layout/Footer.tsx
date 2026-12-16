import Link from "next/link";
import { PendingLabel } from "@/components/ui/PendingLabel";
import { Container } from "@/components/ui/Section";
import { projectIntro } from "@/content/project";
import { navLinks, siteConfig } from "@/lib/site";

const headingClass = "flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.26em] text-accent";

export function Footer({ topHref = "#top" }: { topHref?: string }) {
  const pages = navLinks.filter((link) => link.href !== "/enquire");

  return (
    <footer data-tone="dark" className="footer relative isolate overflow-hidden bg-ink text-page">
      {/* A champagne rule along the top edge. */}
      <div aria-hidden="true" className="footer-rule h-px w-full" />

      <Container className="pt-10 md:pt-12">
        <div className="grid gap-9 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p aria-label={siteConfig.name} className="font-display text-4xl font-medium leading-none tracking-[-0.01em] md:text-5xl">
              {siteConfig.shortName}
              <span className="mt-3 flex items-center gap-4 font-sans text-xs font-semibold uppercase tracking-[0.26em] text-accent">
                <span aria-hidden="true" className="h-px w-10 bg-accent" />
                {siteConfig.byline}
              </span>
            </p>
            <p className="mt-5 max-w-xs text-base leading-7 text-page/85">
              {projectIntro.footer[0]} in {projectIntro.location}.
            </p>
            <Link
              href="/enquire"
              className="footer-cta mt-5 inline-flex min-h-12 items-center gap-3 px-6 text-xs font-bold uppercase tracking-[0.18em]"
            >
              Enquire
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <nav aria-label="Footer" className="lg:col-span-4 lg:col-start-6">
            <h2 className={headingClass}>
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
              Explore
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-8">
              {pages.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="footer-link flex min-h-10 items-center justify-between gap-3 border-b border-moss/60 font-display text-lg">
                    {link.label}
                    <span aria-hidden="true" className="footer-arrow font-sans text-sm text-accent">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3 lg:col-start-10">
            <h2 className={headingClass}>
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
              Contact
            </h2>
            <div className="mt-3 space-y-4 text-base text-page/85">
              <p>
                <PendingLabel>Contact details pending</PendingLabel>
              </p>
              <p>
                <PendingLabel>Regulatory details pending</PendingLabel>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-moss/70 py-4 text-sm text-page sm:flex-row sm:items-center sm:justify-between">
          <p>© {siteConfig.name}.</p>
          <a href={topHref} className="footer-link inline-flex min-h-11 items-center gap-2 font-semibold uppercase tracking-[0.2em]">
            Back to top
            <span aria-hidden="true" className="text-accent">
              ↑
            </span>
          </a>
        </div>
      </Container>

    </footer>
  );
}
