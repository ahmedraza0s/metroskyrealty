/** 11th-floor amenities, as confirmed by the client. */
import type { Amenity } from "@/types/content";

export const amenitiesIntro = {
  eyebrow: "The 11th Floor",
  heading: ["Life,", "Elevated."],
  description: "A dedicated collection of lifestyle spaces, thoughtfully brought together on the 11th floor.",
  floor: "11th",
  floorLabel: "Floor Amenities",
  /** Closing line: the fact that every space is on the 11th floor. */
  closing: "All on the 11th floor.",
  closingLine: "Six spaces. One floor.",
} as const;

export const amenities: readonly Amenity[] = [
  { id: "swimming-pool", title: "Swimming Pool", icon: "pool" },
  { id: "ladies-gym", title: "Ladies Gym", icon: "kettlebell" },
  { id: "gents-gym", title: "Gents Gym", icon: "dumbbell" },
  { id: "party-lawn", title: "Party Lawn", icon: "lawn" },
  { id: "indoor-games", title: "Indoor Games", icon: "games" },
  { id: "multipurpose-room", title: "Multipurpose Room", icon: "multipurpose" },
];

export interface AmenityFeature {
  amenityId: Amenity["id"];
  /** The existing gallery render for this amenity (`src/content/gallery.ts`). */
  galleryId: string;
  /** Describes only what the render shows. */
  caption: string;
}

export interface AmenityCategory {
  id: "fitness" | "leisure" | "gather";
  title: string;
  /** Temporary copy, pending client review. It names only the amenities listed. */
  description: string;
  features: readonly AmenityFeature[];
}

export const amenityCategories: readonly AmenityCategory[] = [
  {
    id: "fitness",
    title: "Fitness & Wellness",
    description: "An indoor swimming pool and separate gyms for ladies and gents, set aside for everyday wellness.",
    features: [
      { amenityId: "swimming-pool", galleryId: "swimming-pool", caption: "A wooden deck, planted wall panels and lanterns" },
      { amenityId: "ladies-gym", galleryId: "ladies-gym", caption: "Yoga mats, exercise balls and mirrored walls" },
      { amenityId: "gents-gym", galleryId: "gents-gym", caption: "Exercise bikes and a dumbbell rack" },
    ],
  },
  {
    id: "leisure",
    title: "Leisure & Recreation",
    description: "A games room and a flexible multipurpose room, for play and for time together.",
    features: [
      { amenityId: "indoor-games", galleryId: "indoor-games", caption: "Carrom, table football and billiards" },
      { amenityId: "multipurpose-room", galleryId: "multipurpose", caption: "Cushioned seating, a projector and a wall screen" },
    ],
  },
  {
    id: "gather",
    title: "Gather & Celebrate",
    description: "A party lawn for celebrations and larger gatherings.",
    features: [{ amenityId: "party-lawn", galleryId: "event-hall", caption: "Arched windows and rows of seating" }],
  },
];
