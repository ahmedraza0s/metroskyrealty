import Image from "next/image";
import type { MediaAsset } from "@/types/content";
import { PendingLabel } from "./PendingLabel";

interface MediaFrameProps extends MediaAsset {
  /** Must set a size or aspect ratio. */
  className: string;
  sizes: string;
  tone?: "light" | "dark";
  fit?: "cover" | "contain";
  pendingText?: string;
}

/** An approved image, or a neutral architectural placeholder. */
export function MediaFrame({
  image,
  alt,
  className,
  sizes,
  tone = "light",
  fit = "cover",
  pendingText = "Image pending",
}: MediaFrameProps) {
  if (image) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          placeholder="blur"
          className={fit === "cover" ? "object-cover" : "object-contain"}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex items-center justify-center overflow-hidden ${
        tone === "dark" ? "bg-ink text-page" : "bg-media text-ink"
      } ${className}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-25"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
      >
        <path d="M0 100 38 62V0M38 62h62M62 62V20h38M0 0l38 38" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="relative">
        <PendingLabel>{pendingText}</PendingLabel>
      </span>
    </div>
  );
}
