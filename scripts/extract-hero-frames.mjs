// Rebuilds public/hero/ from the final hero video. Needs ffmpeg on PATH.
// Usage: node scripts/extract-hero-frames.mjs
//
// Source: src/media/Creating_architectural_lighting_\u2026_224c52b3.mp4
// (1280 x 720, 24 fps, 192 frames, 8 s). Frames are only selected and re-encoded,
// never altered, generated or re-timed. Step 1 keeps the complete lossless sequence
// in src/media/hero-source-frames/ (src-0001.png to src-0192.png). Step 2 encodes the
// selection below to WebP. The selection (1-based source frame numbers) was chosen by
// equal cumulative visual change between frames, so scroll speed feels even; the
// largest gap is 4 source frames, and the first and last frames are kept.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";

const source = "src/media/Creating_architectural_lighting_\u2026_224c52b3.mp4";
const sourceDir = "src/media/hero-source-frames";
const selected = [1, 5, 8, 10, 13, 16, 18, 21, 23, 25, 27, 29, 31, 33, 35, 37, 40, 41, 43, 45, 47, 49, 50, 52, 54, 55, 57, 58, 60, 61, 63, 64, 66, 67, 69, 71, 72, 74, 75, 77, 79, 80, 81, 83, 85, 86, 88, 89, 90, 92, 94, 95, 97, 98, 99, 101, 103, 104, 105, 107, 109, 111, 112, 113, 115, 117, 119, 120, 121, 123, 125, 127, 129, 130, 132, 134, 136, 137, 139, 141, 143, 144, 145, 147, 149, 152, 153, 155, 157, 159, 161, 162, 165, 167, 169, 170, 173, 175, 177, 178, 179, 180, 181, 183, 184, 185, 186, 187, 188, 189, 191, 192];
const sets = [
  { name: "desktop", width: 1280, height: 720, quality: 80 },
  { name: "mobile", width: 854, height: 480, quality: 76 },
];

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);

if (!existsSync(`${sourceDir}/src-0192.png`)) {
  mkdirSync(sourceDir, { recursive: true });
  ffmpeg("-i", source, "-fps_mode", "passthrough", "-compression_level", "3", `${sourceDir}/src-%04d.png`);
}

for (const { name, width, height, quality } of sets) {
  const dir = `public/hero/${name}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  selected.forEach((frame, index) => {
    // Desktop frames are native size; mobile frames are scaled down only.
    const filters = width === 1280 ? [] : [`scale=${width}:${height}:flags=lanczos+accurate_rnd+full_chroma_int`];
    ffmpeg(
      "-i", `${sourceDir}/src-${String(frame).padStart(4, "0")}.png`,
      ...(filters.length ? ["-vf", filters.join(",")] : []),
      "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6",
      `${dir}/frame-${String(index + 1).padStart(4, "0")}.webp`,
    );
  });

  const files = readdirSync(dir);
  const bytes = files.reduce((sum, file) => sum + statSync(`${dir}/${file}`).size, 0);
  console.log(`${name}: ${files.length} frames, ${(bytes / 1048576).toFixed(1)} MB`);
}
