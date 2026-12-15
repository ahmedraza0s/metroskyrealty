/** Project introduction, as supplied by the client. */
import { amenitiesIntro } from "@/content/amenities";
import { siteConfig } from "@/lib/site";

export const projectIntro = {
  eyebrow: "The project",
  /** Set on two lines; the second is the accent. */
  heading: ["A New Perspective", "on Elevated Living."],
  location: "Mohammadwadi, Pune",
  imageAlt: `${siteConfig.name} at night, with warmly lit towers behind a lawn and boundary lights`,
  imageLabel: "Night view",
  /** Drawn only from facts already supplied: the style, the place and the amenities floor. */
  highlights: [
    { value: "Contemporary", label: "Architecture" },
    { value: "Mohammadwadi", label: "Pune, India" },
    { value: amenitiesIntro.floor, label: amenitiesIntro.floorLabel },
  ],
  footer: ["Contemporary architecture", "Pune, India"],
  paragraphs: [
    `A thoughtfully envisioned residential address in Mohammadwadi, Pune, ${siteConfig.shortName} brings together contemporary architecture, inviting spaces and lifestyle amenities designed around everyday living.`,
    "With its distinctive architectural presence and carefully considered residential environment, the project offers a setting where comfort, convenience and modern living come together.",
    `More than just a place to reside, ${siteConfig.shortName} is envisioned as a place to create meaningful moments and enjoy a better everyday experience.`,
  ],
} as const;
