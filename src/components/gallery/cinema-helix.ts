/**
 * The cinematic gallery: the photographs as real frames
 * on a helix around a central axis, with a translucent ribbon wound inside it.
 * Scroll moves one value: the camera descends and the helix turns together.
 * Scroll is owned by the caller, which only passes a position in image units.
 */
import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Cinema, CinemaOptions, CinemaPhoto } from "./cinema-engine";

const FOV = 42;
/** Every frame is this wide (world units) and as tall as its photograph asks, so nothing is cropped. */
const TILE_WIDTH = 8;
/** The tallest photograph's proportion, used so that no frame outgrows the stage. */
const TALLEST = 1.6;
const RADIUS = 5.4;
/** Turn and fall from one frame to the next. */
const TURN = 1.12;
const FALL = 3.3;
/** The resting turn that lets the thickness of the held frame show. */
const LEAN = -0.07;
/** Room kept above the photograph, and for the controls below it (wide, narrow; px). */
const TOP_SPACE = 44;
const BOTTOM_SPACE = [96, 164] as const;
/** Share of the stage width the held photograph takes (wide, narrow). */
const FILL = [0.66, 0.97] as const;
/**
 * The phone helix: a tall, gently winding column. Frames sit one above the next with almost no
 * overlap and turn only a little, so the held photograph faces the viewer squarely and its
 * neighbours recede above and below it, dimmed and smaller, as part of the same winding.
 */
const PHONE_TURN = 0.45;
const PHONE_FALL = 4.9;
/** How much the neighbours darken and shrink (share, at one frame away). */
const PHONE_DIM = 0.5;
const PHONE_SHRINK = 0.12;
/** The first photograph has nothing above it and the last nothing below: each moves into that room. */
const PHONE_OPENING = 0.09;
const PHONE_CLOSING = 0.18;
/** Below desktop width, a very wide photograph is enlarged so it is not dwarfed; never cropped. */
const WIDE_PHOTO = { from: 1.9, limit: 1.14, phoneLimit: 1.03 };
/**
 * Enlarges the finished picture evenly (wide, narrow): perspective, overlaps and
 * motion are unchanged. Phones stay at 1: any larger and the frame meets the edge.
 */
const ZOOM = [1.09, 1] as const;
const DESKTOP = 1024;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
/** Holds on each photograph, then travels to the next. */
const withDwell = (position: number) => {
  const index = Math.floor(position);
  return index + smooth(clamp((position - index - 0.18) / 0.64, 0, 1));
};

/** The smallest offered file that still covers `pixels` across. */
function fileFor({ src, srcSet }: CinemaPhoto, pixels: number) {
  const offered = (srcSet ?? "")
    .split(", ")
    .map((entry) => entry.trim().split(" "))
    .map(([url, size]) => ({ url, size: Number.parseInt(size ?? "", 10) }))
    .filter((entry) => entry.url && entry.size > 0)
    .sort((a, b) => a.size - b.size);
  return (offered.find((entry) => entry.size >= pixels) ?? offered.at(-1))?.url ?? src;
}

function roundedRect(width: number, height: number, radius: number) {
  const x = width / 2;
  const y = height / 2;
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  return shape;
}

interface Tile {
  group: Group;
  photo: MeshBasicMaterial;
  /** Rebuilt once the photograph's proportion is known. */
  frame: Group;
  /** The sizes held: a light file for distant frames, a sharp one near the front. */
  light: Texture | null;
  sharp: Texture | null;
  loading: { light: boolean; sharp: boolean };
  /** A file that will not download is tried again after a pause, and only a few times. */
  failures: { light: number; sharp: number };
  retryAt: { light: number; sharp: number };
}

export function createHelix({ host, photos, onIndex, onContextLost }: CinemaOptions): Cinema {
  const compact = window.matchMedia("(max-width: 48rem), (pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
  renderer.domElement.className = "block size-full";
  host.append(renderer.domElement);

  const style = getComputedStyle(host);
  const token = (name: string) => new Color(style.getPropertyValue(name).trim());
  const ivory = token("--cinema-ivory");
  const trim = token("--cinema-trim");
  const emerald = token("--cinema-emerald");
  const night = emerald.clone().multiplyScalar(0.16);

  // Decided once: the frames and ribbons are built to this spacing.
  const phoneStage = host.clientWidth < 768;
  const fall = phoneStage ? PHONE_FALL : FALL;
  const turn = phoneStage ? PHONE_TURN : TURN;
  const compactStage = host.clientWidth < DESKTOP;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 200);
  const helix = new Group();
  scene.add(helix);

  scene.add(new HemisphereLight(ivory, night, 1.1));
  const key = new DirectionalLight(ivory, 1.5);
  key.position.set(-6, 8, 10);
  const glint = new PointLight(trim, 40, 40);
  scene.add(key, glint);

  // Smoked glass: dark and mostly clear, catching the lights along its sides.
  const glass = new MeshStandardMaterial({
    color: night,
    emissive: emerald,
    emissiveIntensity: 0.05,
    roughness: 0.16,
    metalness: 0.35,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const edge = new LineBasicMaterial({ color: trim.clone().lerp(ivory, 0.5), transparent: true, opacity: 0.5 });
  const rod = new MeshStandardMaterial({ color: trim.clone().lerp(ivory, 0.6), roughness: 0.25, metalness: 0.6, transparent: true, opacity: 0.55 });
  const spoke = new CylinderGeometry(0.028, 0.028, RADIUS - 2.7, 6);
  const geometries: BufferGeometry[] = [spoke];
  const materials: Material[] = [glass, edge, rod];

  const buildFrame = (tile: Tile, aspect: number) => {
    if (compactStage) tile.frame.scale.setScalar(clamp(aspect / WIDE_PHOTO.from, 1, phoneStage ? WIDE_PHOTO.phoneLimit : WIDE_PHOTO.limit));
    const height = TILE_WIDTH / aspect;
    const slab = new ExtrudeGeometry(roundedRect(TILE_WIDTH + 0.22, height + 0.22, 0.1), {
      depth: 0.2,
      bevelEnabled: false,
      curveSegments: 4,
    });
    slab.translate(0, 0, -0.1);
    const outline = new EdgesGeometry(slab, 40);
    const picture = new PlaneGeometry(TILE_WIDTH, height);
    geometries.push(slab, outline, picture);
    const front = new Mesh(picture, tile.photo);
    front.position.z = 0.106;
    const back = new Mesh(picture, tile.photo);
    back.position.z = -0.106;
    back.rotation.y = Math.PI;
    tile.frame.add(new Mesh(slab, glass), new LineSegments(outline, edge), front, back);
  };

  const tiles: Tile[] = photos.map((_, index) => {
    const group = new Group();
    const angle = index * turn;
    group.position.set(Math.sin(angle) * RADIUS, -index * fall, Math.cos(angle) * RADIUS);
    group.rotation.y = angle;
    group.visible = false;
    const frame = new Group();
    // A slender rod from the ribbon to the back of the frame.
    const arm = new Mesh(spoke, rod);
    arm.rotation.x = Math.PI / 2;
    arm.position.z = -(RADIUS - 2.7) / 2 - 0.1;
    group.add(frame, arm);
    helix.add(group);
    const photo = new MeshBasicMaterial({ toneMapped: false });
    materials.push(photo);
    return { group, frame, photo, light: null, sharp: null, loading: { light: false, sharp: false }, failures: { light: 0, sharp: 0 }, retryAt: { light: 0, sharp: 0 } };
  });

  // On phones the ribbon is a quiet backdrop, so its rims are fainter than the frames' outlines.
  const ribbonEdge = edge.clone();
  ribbonEdge.opacity = 0.2;
  materials.push(ribbonEdge);

  /** A band wound on the axis, always inside the frames so it never covers the held photograph. */
  const addRibbon = (radius: number, height: number, phase: number, opacity: number) => {
    const from = -2;
    const length = photos.length + 3;
    const rows = length * (compact ? 18 : 30);
    const points: number[] = [];
    const indices: number[] = [];
    const rims: [Vector3[], Vector3[]] = [[], []];
    for (let row = 0; row <= rows; row++) {
      const t = from + (row / rows) * length;
      const angle = t * turn + phase;
      // The band breathes and tips as it winds, which is what lets it catch light.
      const half = (height / 2) * (0.72 + 0.28 * Math.sin(t * 2.3 + phase));
      const tip = 0.35 * Math.sin(t * 1.7);
      for (const [side, direction] of [1, -1].entries()) {
        const reach = radius + direction * tip;
        const point = new Vector3(Math.sin(angle) * reach, -t * fall - fall / 2 + direction * half, Math.cos(angle) * reach);
        points.push(point.x, point.y, point.z);
        rims[side].push(point);
      }
      if (row < rows) {
        const a = row * 2;
        indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
    const band = new BufferGeometry();
    band.setAttribute("position", new Float32BufferAttribute(points, 3));
    band.setIndex(indices);
    band.computeVertexNormals();
    const material = new MeshStandardMaterial({
      color: ivory.clone().lerp(trim, 0.3),
      roughness: 0.2,
      metalness: 0.45,
      emissive: ivory,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity,
      side: DoubleSide,
      depthWrite: false,
    });
    helix.add(new Mesh(band, material));
    geometries.push(band);
    materials.push(material);
    for (const rim of rims) {
      const line = new BufferGeometry().setFromPoints(rim);
      geometries.push(line);
      helix.add(new Line(line, phoneStage ? ribbonEdge : edge));
    }
  };
  addRibbon(3.3, 2, 0, phoneStage ? 0.16 : 0.46);
  addRibbon(2.2, 0.8, Math.PI, phoneStage ? 0.09 : 0.28);

  let width = 1;
  let height = 1;
  let target = 0;
  let current: number | null = null;
  let reported = -1;
  let frameId = 0;
  let last = 0;
  let disposed = false;

  const load = (tile: Tile, index: number, kind: "light" | "sharp") => {
    if (tile[kind] || tile.loading[kind] || tile.failures[kind] >= 3 || performance.now() < tile.retryAt[kind]) return;
    tile.loading[kind] = true;
    const narrow = width < 768;
    const pixels = width * FILL[narrow ? 1 : 0] * ZOOM[narrow ? 1 : 0] * renderer.getPixelRatio();
    const image = new Image();
    image.decoding = "async";
    image.src = fileFor(photos[index], kind === "sharp" ? pixels : Math.min(640, pixels));
    image
      .decode()
      .then(() => {
        if (disposed) return;
        const texture = new Texture(image);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        texture.needsUpdate = true;
        tile[kind] = texture;
        if (tile.frame.children.length === 0) buildFrame(tile, image.naturalWidth / image.naturalHeight);
        request();
      })
      .catch(() => {
        tile.failures[kind] += 1;
        tile.retryAt[kind] = performance.now() + 3000 * tile.failures[kind];
      })
      .finally(() => {
        tile.loading[kind] = false;
      });
  };

  const drop = (tile: Tile, kind: "light" | "sharp") => {
    tile[kind]?.dispose();
    tile[kind] = null;
  };

  const layout = (position: number) => {
    const eased = withDwell(position);
    helix.rotation.y = -eased * turn + (phoneStage ? 0 : LEAN);
    camera.position.y = -eased * fall;
    frameView(clamp(eased - (photos.length - 2), 0, 1) - clamp(1 - eased, 0, 1));
    glint.position.set(3, camera.position.y + 2.5, camera.position.z - 4);

    tiles.forEach((tile, index) => {
      const distance = Math.abs(index - eased);
      // Phones: the neighbours shrink a little as they recede.
      tile.group.scale.setScalar(phoneStage ? 1 - PHONE_SHRINK * smooth(clamp(distance, 0, 1)) : 1);
      // Progressive: nothing far away is fetched, and only the neighbours of the held frame are sharp.
      if (distance < 3.2) load(tile, index, "light");
      else if (distance > 5) drop(tile, "light");
      if (distance < 1.2) load(tile, index, "sharp");
      else if (distance > 2.5) drop(tile, "sharp");

      const texture = tile.sharp ?? tile.light;
      // Never an empty frame: a tile appears only once it has a photograph.
      tile.group.visible = distance < 3.6 && texture !== null;
      if (tile.photo.map !== texture) {
        tile.photo.map = texture;
        tile.photo.needsUpdate = true;
      }
      tile.photo.color.setScalar(phoneStage ? 1 - PHONE_DIM * smooth(clamp(distance, 0, 1)) : 1 - Math.min(distance, 2) * 0.16);
    });

    const index = clamp(Math.round(eased), 0, tiles.length - 1);
    if (index !== reported) {
      reported = index;
      onIndex(index);
    }
  };

  // Draws only while something is moving or has just changed.
  const tick = (time: number) => {
    frameId = 0;
    const delta = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
    last = time;
    const from = current ?? target;
    current = from + (target - from) * (1 - Math.exp(-delta * 8));
    if (Math.abs(target - current) < 0.001) current = target;
    layout(current);
    renderer.render(scene, camera);
    if (current !== target) request();
    else last = 0;
  };

  function request() {
    if (!frameId && !disposed) frameId = requestAnimationFrame(tick);
  }

  /** Shift the picture, not the camera, so the frame sits above the controls and stays square on. */
  let settled = -1;
  const frameView = (drift: number) => {
    settled = drift;
    const phone = width < 768;
    const available = Math.max(160, height - TOP_SPACE - BOTTOM_SPACE[phone ? 1 : 0]);
    const centre = TOP_SPACE + available * (phone ? 0.47 + (drift > 0 ? PHONE_CLOSING : PHONE_OPENING) * drift : 0.5);
    camera.setViewOffset(width, height, 0, height / 2 - centre, width, height);
  };

  /** Stands the camera so the held photograph fits the stage, above the controls. */
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    const narrow = width < 768;
    const available = Math.max(160, height - TOP_SPACE - BOTTOM_SPACE[narrow ? 1 : 0]);
    const slope = 2 * Math.tan((FOV * Math.PI) / 360);
    const byWidth = TILE_WIDTH / (slope * (width / height) * FILL[narrow ? 1 : 0]);
    const byHeight = TILE_WIDTH / TALLEST / (slope * (available / height) * 0.94);
    camera.aspect = width / height;
    camera.zoom = ZOOM[width < DESKTOP ? 1 : 0];
    camera.position.z = RADIUS + Math.max(byWidth, byHeight);
    frameView(settled);
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const handleLost = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener("webglcontextlost", handleLost);

  return {
    setPosition(position) {
      target = clamp(position, 0, tiles.length - 1);
      request();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleLost);
      for (const tile of tiles) {
        drop(tile, "light");
        drop(tile, "sharp");
      }
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
