"""
Builds the hero's scroll frames from two stills: evening and night.

    python scripts/build-hero-frames.py            # writes public/hero/
    python scripts/build-hero-frames.py --preview  # writes a contact sheet and mask only

Needs Python with numpy, scipy and Pillow (build-time only, not part of the site).

Nothing is invented: every pixel comes from the two supplied images. What the
script decides is *when* each part of the picture changes:

  * the sky, lawn and trees cross-fade slowly from evening to night;
  * the ground and garden darken a little ahead of the sky;
  * the building changes floor by floor from the bottom up, with each room a
    little ahead or behind its neighbour, so the lights come on gradually and
    the evening shadow climbs the facade.

Frame 1 is exactly the evening image and the last frame exactly the night one.
"""

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
EVENING = ROOT / "src" / "media" / "hero-evening.png"
NIGHT = ROOT / "src" / "media" / "hero-night.png"
OUT = ROOT / "public" / "hero"

FRAMES = 97
SIZES = {"desktop": (1600, 900), "mobile": (854, 480)}
WEBP_QUALITY = 74

# Where the building stands in the stills (pixels at 1672 x 941).
BUILDING_X = (262, 1578)
ROOF_Y, BASE_Y = 150, 820


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def load():
    a = Image.open(EVENING).convert("RGB")
    b = Image.open(NIGHT).convert("RGB")
    if b.size != a.size:
        b = b.resize(a.size, Image.LANCZOS)
    return np.asarray(a, dtype=np.float32) / 255.0, np.asarray(b, dtype=np.float32) / 255.0


def building_mask(a, b):
    """Soft mask of the facade. The roofline is read from the night still, where
    the roof edges are picked out by a bright orange light strip; the topmost such
    pixel in each column is the top of the building."""
    h, w, _ = a.shape
    r, g, bl = b[..., 0], b[..., 1], b[..., 2]
    strip = (r > 0.72) & (g > 0.42) & (bl < 0.55) & ((r - bl) > 0.30)

    x0, x1 = BUILDING_X
    roof = np.full(w, h, dtype=np.int32)
    for x in range(x0, x1):
        # Skip the tree that hangs in from the top left, which is lit the same colour.
        top = 380 if x < 592 else 120
        ys = np.flatnonzero(strip[top:BASE_Y, x])
        if ys.size:
            roof[x] = top + int(ys[0])
    roof[x0:x1] = ndi.median_filter(roof[x0:x1], size=9, mode="nearest")

    y = np.arange(h)[:, None]
    m = (y >= (roof[None, :] + 5)) & (y <= BASE_Y + 22) & (roof[None, :] < h)
    return ndi.gaussian_filter(m.astype(np.float32), 1.4)


def reveal_times(shape, seed=7):
    """When each pixel of the facade changes: bottom floors first, rooms staggered."""
    h, w = shape
    rng = np.random.default_rng(seed)
    y = np.arange(h, dtype=np.float32)[:, None] * np.ones((1, w), dtype=np.float32)
    climb = np.clip((BASE_Y - y) / (BASE_Y - ROOF_Y), 0.0, 1.0)

    # Rooms: soft blobs about a window wide, so some come on before their neighbours.
    rooms = ndi.gaussian_filter(rng.standard_normal((h, w)).astype(np.float32), 9)
    rooms /= np.abs(rooms).max()
    # Each floor also leads or lags a little as a whole.
    floor_h = 21
    floors = rng.uniform(-1, 1, size=h // floor_h + 2).astype(np.float32)
    floor_jitter = floors[(y // floor_h).astype(int)]

    return 0.06 + 0.70 * climb + 0.07 * rooms + 0.015 * floor_jitter


def compose(a, b, m, times, ground, t):
    sky = smoothstep(0.03, 0.90, t)
    dusk_ground = smoothstep(0.00, 0.66, t)
    facade = smoothstep(0.0, 0.14, t - times)
    background = ground * dusk_ground + (1.0 - ground) * sky
    weight = m * facade + (1.0 - m) * background
    if t >= 1.0:
        weight = np.ones_like(weight)
    return a + (b - a) * weight[..., None]


def save(img, size, path):
    out = Image.fromarray((np.clip(img, 0, 1) * 255.0 + 0.5).astype(np.uint8))
    out.resize(size, Image.LANCZOS).save(path, "WEBP", quality=WEBP_QUALITY, method=4)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()

    for f in (EVENING, NIGHT):
        if not f.exists():
            sys.exit(f"Missing {f}")

    a, b = load()
    h, w, _ = a.shape
    m = building_mask(a, b)
    times = reveal_times((h, w))
    yy = np.arange(h, dtype=np.float32)[:, None] * np.ones((1, w), dtype=np.float32)
    ground = smoothstep(770, 800, yy)

    if args.preview:
        tmp = ROOT / "scripts" / ".preview"
        tmp.mkdir(exist_ok=True)
        Image.fromarray((m * 255).astype(np.uint8)).save(tmp / "mask.png")
        picks = [0.0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1.0]
        tiles = [Image.fromarray((np.clip(compose(a, b, m, times, ground, t), 0, 1) * 255).astype(np.uint8)).resize((640, 360)) for t in picks]
        sheet = Image.new("RGB", (1920, 1080))
        for i, tile in enumerate(tiles):
            sheet.paste(tile, ((i % 3) * 640, (i // 3) * 360))
        sheet.save(tmp / "sheet.png")
        print("preview written to", tmp)
        return

    for name, size in SIZES.items():
        (OUT / name).mkdir(parents=True, exist_ok=True)
    for i in range(FRAMES):
        t = i / (FRAMES - 1)
        frame = compose(a, b, m, times, ground, t)
        for name, size in SIZES.items():
            save(frame, size, OUT / name / f"frame-{i + 1:04d}.webp")
        if i % 16 == 0:
            print("frame", i + 1, "of", FRAMES)
    print("done")


if __name__ == "__main__":
    main()
