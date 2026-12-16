const shortName = "Phoenix Towers";
const byline = "by Metro Sky";

export const siteConfig: {
  /** Official project and website name. */
  name: string;
  /** The two parts of the name, for the stacked logo. */
  shortName: string;
  byline: string;
  /** Public address of the site, from `NEXT_PUBLIC_SITE_URL`. `null` until a domain is confirmed. */
  url: string | null;
  /** Google Form link; `null` until supplied. */
  enquiryFormUrl: string | null;
} = {
  name: `${shortName} ${byline}`,
  shortName,
  byline,
  url: process.env.NEXT_PUBLIC_SITE_URL || null,
  enquiryFormUrl: null,
};

export const navLinks = [
  { href: "/#top", label: "Home" },
  { href: "/#about", label: "Project" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#location", label: "Location" },
  { href: "/enquire", label: "Enquire" },
] as const;
