/**
 * Residences content. The plans are the client's original artwork, shown
 * untouched. Every note below was checked against the plan itself: nothing is
 * added (no areas, no unlabelled dimensions, no names the plan does not carry).
 */
import type { StaticImageData } from "next/image";
import oneBhk from "@/media/floor-plans/1BHK_3D_Labelled_Concept.png";
import twoBhkA from "@/media/floor-plans/2BHK_3D_Concept_Unlabelled.png";
import twoBhkB from "@/media/floor-plans/78C2B558-EB62-46E2-ADFF-7C444287E823.png";
import threeBhk from "@/media/floor-plans/3BHK_3D_Labelled_Independent_Concept.png";
import fourBhk from "@/media/floor-plans/4BHK_3D_Labelled_Independent_Concept.png";
import floorLayout from "@/media/floor-plans/52FEFE11-D8A1-4540-AE67-A88B2D7C1B58.png";

export const residencesIntro = {
  eyebrow: "The Residences",
  heading: ["The Art of", "Living."],
  description: "Thoughtfully designed spaces that bring comfort, functionality and contemporary living together.",
  explorerTitle: "Explore the plans",
} as const;

export interface FloorPlan {
  id: string;
  /** Selector label. */
  label: string;
  /** What the plan shows, in a few words. */
  summary: string;
  image: StaticImageData;
  alt: string;
  /** Whether the plan itself carries room labels and dimensions. */
  labelled: boolean;
}

export const floorPlans: readonly FloorPlan[] = [
  {
    id: "1bhk",
    label: "1 BHK",
    summary: "One bedroom, living and dining, kitchen, toilet, balcony and dry balcony",
    image: oneBhk,
    alt: "Isometric 1 BHK unit plan with labelled rooms and dimensions: bedroom, living and dining, kitchen, toilet, balcony and dry balcony.",
    labelled: true,
  },
  {
    id: "2bhk-a",
    label: "2 BHK · A",
    summary: "Two bedrooms, two toilets, living and dining, kitchen and two balconies",
    image: twoBhkA,
    alt: "Isometric two-bedroom unit plan with two toilets, an open living and dining area, a kitchen and two balconies. The plan carries no labels.",
    labelled: false,
  },
  {
    id: "2bhk-b",
    label: "2 BHK · B",
    summary: "Two bedrooms, two toilets, living and dining, kitchen and two balconies",
    image: twoBhkB,
    alt: "Isometric two-bedroom unit plan, a second layout, with two toilets, living and dining areas, a kitchen and two balconies. The plan carries no labels.",
    labelled: false,
  },
  {
    id: "3bhk",
    label: "3 BHK",
    summary: "Three bedrooms with three toilets, living, dining, kitchen, balcony and dry balcony",
    image: threeBhk,
    alt: "Isometric 3 BHK unit plan with labelled rooms and dimensions: master bedroom, two further bedrooms, three toilets, living, dining, kitchen, balcony, dry balcony and entry.",
    labelled: true,
  },
  {
    id: "4bhk",
    label: "4 BHK",
    summary: "Four bedrooms with four toilets, living, dining, kitchen, two balconies and a dry balcony",
    image: fourBhk,
    alt: "Isometric 4 BHK unit plan with labelled rooms and dimensions: master bedroom, three further bedrooms, four toilets, living, dining, kitchen, balconies, dry balcony and entry.",
    labelled: true,
  },
  {
    id: "floor",
    label: "Floor Layout",
    summary: "Eight apartments arranged around the lifts and staircases",
    image: floorLayout,
    alt: "Isometric floor layout showing eight apartments in a mirrored arrangement around two lift and staircase cores. The plan carries no labels.",
    labelled: false,
  },
];
