/**
 * The earlier (classic) gallery: framed photographs placed in depth with CSS 3D, in
 * front of curved glass drawn with WebGL. Both share one camera, and one world
 * unit is one CSS pixel on the plane facing it.
 * Scroll is owned by the caller, which only passes a position in image units.
 */
import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { createHelix } from "./cinema-helix";

export interface CinemaPhoto {
  src: string;
  srcSet?: string;
}

export interface CinemaOptions {
  host: HTMLElement;
  photos: readonly CinemaPhoto[];
  onIndex: (index: number) => void;
  onContextLost: () => void;
}

export interface Cinema {
  setPosition: (position: number) => void;
  dispose: () => void;
}

interface Panel {
  card: HTMLDivElement;
  image: HTMLImageElement;
  /** The two faces that give the tile its thickness. */
  sides: [right: HTMLDivElement, bottom: HTMLDivElement];
  pillars: [HTMLDivElement, HTMLDivElement];
}

const FOV = 32;
/** Room kept above the photograph, and for the controls below it (wide, narrow). */
const TOP_SPACE = 44;
const BOTTOM_SPACE = [96, 168] as const;
/** The held photograph stands this far forward of the plane (px), turned this much (rad; wide, narrow). */
const PROJECTION = 44;
const REST_YAW = [-0.12, -0.07] as const;
/** How far each tile's side faces reach right of and below the photograph (wide, narrow). */
const THICKNESS = [
  [18, 14],
  [9, 7],
] as const;
/** Share of the spare height left above the photograph; the rest falls below it (wide, narrow). */
const HEADROOM = [0.2, 0.25] as const;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

const GLASS_VERTEX = `
  uniform float bend;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 point = position;
    point.x += bend * sin(uv.y * 4.2);
    point.z += bend * 0.6 * cos(uv.y * 3.1);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

/* A curved pane seen mostly by its edges: bright rims, faint body, fine flutes. */
const GLASS_FRAGMENT = `
  uniform vec3 tint;
  uniform vec3 rim;
  uniform float strength;
  varying vec2 vUv;
  void main() {
    float side = abs(vUv.x * 2.0 - 1.0);
    float edge = pow(side, 16.0) + 0.3 * pow(side, 5.0);
    float body = 0.07 * pow(side, 2.0) + 0.02;
    float flute = pow(0.5 + 0.5 * sin(vUv.x * 46.0), 18.0) * 0.07;
    float fade = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
    vec3 colour = mix(tint, rim, edge);
    gl_FragColor = vec4(colour, (edge + body + flute) * fade * strength);
    #include <colorspace_fragment>
  }
`;

/** Holds on each photograph, then travels to the next. */
function withDwell(position: number) {
  const index = Math.floor(position);
  return index + smooth(clamp((position - index - 0.18) / 0.64, 0, 1));
}

export function createCinema(options: CinemaOptions): Cinema {
  // The helix is the gallery; the earlier composition below stays available at `?gallery=classic`.
  if (new URLSearchParams(window.location.search).get("gallery") !== "classic") return createHelix(options);
  const { host, photos, onIndex, onContextLost } = options;
  const compact = window.matchMedia("(max-width: 48rem), (pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
  renderer.domElement.className = "block size-full";
  host.append(renderer.domElement);

  const style = getComputedStyle(host);
  const token = (name: string) => new Color(style.getPropertyValue(name).trim());
  const emerald = token("--cinema-emerald");
  const trim = token("--cinema-trim");
  const ivory = token("--cinema-ivory");

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000);

  // Styled here so the panels can never be out of step with a cached stylesheet.
  const stage = document.createElement("div");
  stage.style.cssText = "position:absolute;inset:0;transform-style:preserve-3d";
  host.append(stage);

  const panels: Panel[] = photos.map((photo) => {
    const card = document.createElement("div");
    card.style.cssText =
      "position:absolute;left:50%;top:50%;visibility:hidden;transform-style:preserve-3d";
    const image = new Image();
    image.alt = "";
    image.draggable = false;
    image.decoding = "async";
    image.sizes = "(max-width: 48rem) 92vw, 63vw";
    if (photo.srcSet) image.srcset = photo.srcSet;
    image.src = photo.src;
    image.style.cssText = "display:block;width:100%;height:100%;object-fit:cover";
    const pillar = () => {
      const element = document.createElement("div");
      element.style.cssText =
        "position:absolute;width:10px;border-radius:5px;" +
        "background:linear-gradient(transparent, color-mix(in srgb, var(--cinema-ivory) 45%, transparent), transparent)";
      return element;
    };
    const pillars: [HTMLDivElement, HTMLDivElement] = [pillar(), pillar()];
    // Smoked architectural glass: mostly clear and dark, with one soft reflection
    // and a fine champagne edge that keeps the thickness legible.
    const mix = (token: string, amount: number) => `color-mix(in srgb, var(--cinema-${token}) ${amount}%, transparent)`;
    const face = (angle: number, reflection: number) => {
      const element = document.createElement("div");
      element.style.cssText =
        "position:absolute;transform-origin:0 0;box-sizing:border-box;" +
        `border:1px solid ${mix("trim", 55)};` +
        `background:linear-gradient(${angle}deg, ${mix("ivory", reflection)}, ${mix("night", 40)} 22%, ${mix("night", 68)} 58%, ${mix("ivory", reflection / 2)} 78%, ${mix("night", 55)})`;
      return element;
    };
    const sides: Panel["sides"] = [face(172, 30), face(96, 20)];
    sides[0].style.left = "100%";
    sides[0].style.top = "0";
    sides[0].style.height = "100%";
    sides[1].style.left = "0";
    sides[1].style.top = "100%";
    sides[1].style.width = "100%";
    // A hairline of light along the front edges, in place of a border.
    const lip = document.createElement("div");
    lip.style.cssText =
      `position:absolute;inset:0;box-shadow:inset 0 1px 0 ${mix("ivory", 65)},inset 1px 0 0 ${mix("ivory", 40)},` +
      `inset -1px 0 0 ${mix("trim", 45)},inset 0 -1px 0 ${mix("trim", 45)}`;
    card.append(image, lip, ...sides, ...pillars);
    stage.append(card);
    // A photograph is only shown once it can be painted: never an empty frame.
    image.decode().then(() => request(), () => {});
    return { card, image, sides, pillars };
  });

  // Curved glass standing far behind the right-hand side of the stage.
  const backdrop = new Group();
  const sheet = new CylinderGeometry(1, 1, 1, 64, 40, true, -0.95, 1.9);
  const panes = [
    { x: 0.34, radius: 0.09, turn: -0.5, bend: 0.55, strength: 1.3, warm: false },
    { x: 0.41, radius: 0.14, turn: 0.35, bend: -0.4, strength: 0.9, warm: true },
    { x: 0.46, radius: 0.07, turn: -0.15, bend: 0.8, strength: 1.4, warm: false },
    { x: 0.53, radius: 0.11, turn: 0.6, bend: -0.6, strength: 1.1, warm: true },
  ].map((spec) => {
    const material = new ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      uniforms: {
        tint: { value: emerald.clone().lerp(ivory, 0.35) },
        rim: { value: spec.warm ? trim : ivory },
        strength: { value: spec.strength },
        bend: { value: spec.bend },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    });
    const mesh = new Mesh(sheet, material);
    backdrop.add(mesh);
    return { ...spec, mesh, material };
  });
  scene.add(backdrop);

  /** Places the glass by where it should appear on screen, whatever its depth. */
  const layoutGlass = (position: number) => {
    backdrop.visible = width > height * 1.1;
    const depth = height * 1.6;
    const scale = (camera.position.z + depth) / camera.position.z;
    panes.forEach((pane, index) => {
      pane.mesh.position.set(pane.x * width * scale, (index % 2 ? -0.04 : 0.05) * height, -depth - index * 40);
      pane.mesh.scale.set(pane.radius * width * scale, height * 1.25 * scale, pane.radius * width * scale);
      pane.mesh.rotation.set(0, pane.turn + position * (index % 2 ? 0.09 : -0.07), index % 2 ? 0.06 : -0.09);
    });
  };

  let width = 1;
  let height = 1;
  let target = 0;
  let current: number | null = null;
  let reported = -1;
  let frameId = 0;
  let last = 0;
  let disposed = false;

  const layout = (position: number) => {
    const eased = withDwell(position);
    const narrow = width < 768;
    const availableWidth = width * (narrow ? 0.9 : 0.68);
    const bottom = BOTTOM_SPACE[narrow ? 1 : 0];
    const availableHeight = Math.max(160, height - TOP_SPACE - bottom);
    // Slight life while a photograph is held.
    const drift = position - Math.round(position);
    layoutGlass(position);

    stage.style.perspective = `${camera.position.z}px`;
    panels.forEach((panel, index) => {
      const distance = index - eased;
      const visible = Math.abs(distance) < 1.5 && panel.image.complete && panel.image.naturalWidth > 0;
      panel.card.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      // The panel takes the photograph's own shape, so nothing is cropped or stretched.
      const aspect = panel.image.naturalWidth / panel.image.naturalHeight;
      const panelWidth = Math.min(availableWidth, availableHeight * aspect);
      const panelHeight = panelWidth / aspect;

      const side = index % 2 === 0 ? 1 : -1;
      const near = clamp(distance, -1, 1);
      const away = Math.abs(near);
      // Sits high in the stage, close under the heading.
      const top = TOP_SPACE + (availableHeight - panelHeight) * HEADROOM[narrow ? 1 : 0];
      const centreY = height / 2 - top - panelHeight / 2;
      const x = side * away * width * 0.24;
      // Far enough that a resting neighbour does not sit under the caption.
      const y = centreY - distance * height * 0.98;
      const z = -away * Math.max(width, height) * 0.42 + PROJECTION * (1 - away);
      const yaw = -side * near * 0.55 + drift * 0.09 + REST_YAW[narrow ? 1 : 0] * (1 - away);
      const pitch = near * 0.2;

      // CSS measures y downward, which also reverses the sense of the pitch.
      const style = panel.card.style;
      style.width = `${panelWidth}px`;
      style.height = `${panelHeight}px`;
      style.transform = `translate3d(${x - (panelWidth + THICKNESS[narrow ? 1 : 0][0]) / 2}px, ${-y - panelHeight / 2}px, ${z}px) rotateX(${-pitch}rad) rotateY(${yaw}rad)`;
      const light = `brightness(${1 - away * 0.55})`;
      panel.image.style.filter = light;

      const [deep, drop] = THICKNESS[narrow ? 1 : 0];
      const [right, under] = panel.sides;
      right.style.width = `${deep}px`;
      right.style.transform = `skewY(${Math.atan2(drop, deep)}rad)`;
      under.style.height = `${drop}px`;
      under.style.transform = `skewX(${Math.atan2(deep, drop)}rad)`;
      right.style.filter = under.style.filter = light;
      // A close contact shadow and a longer cast one, both falling away from the light.
      style.boxShadow = `${deep}px ${drop}px 14px -4px rgb(0 0 0 / 0.3), ${deep * 2}px ${drop * 2 + 14}px 48px -16px rgb(0 0 0 / 0.62)`;

      // They travel a little faster than the panel, which reads as depth.
      panel.pillars.forEach((pillar, end) => {
        const direction = end ? 1 : -1;
        pillar.style.height = `${panelHeight * 0.5}px`;
        pillar.style.left = `${panelWidth * (0.5 + direction * 0.48) - 5}px`;
        pillar.style.top = `${panelHeight * (0.25 + direction * 0.34) + distance * height * 0.16}px`;
        pillar.style.transform = "translateZ(46px)";
        pillar.style.display = narrow ? "none" : "block";
      });
    });

    const index = clamp(Math.round(eased), 0, panels.length - 1);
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

  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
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
      target = clamp(position, 0, panels.length - 1);
      request();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleLost);
      stage.remove();
      for (const pane of panes) pane.material.dispose();
      sheet.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
