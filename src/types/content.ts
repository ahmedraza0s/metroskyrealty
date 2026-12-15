import type { StaticImageData } from "next/image";

export interface MediaAsset {
  /** `null` until the client supplies an approved image. */
  image: StaticImageData | null;
  /** Describes the image, or the missing image while `image` is `null`. */
  alt: string;
}

export interface GalleryCategory {
  id: string;
  label: string;
}

export interface GalleryItem extends MediaAsset {
  id: string;
  categoryId: GalleryCategory["id"];
  caption: string;
}

export interface Amenity {
  id: string;
  title: string;
  icon: "pool" | "kettlebell" | "dumbbell" | "lawn" | "games" | "multipurpose";
}

