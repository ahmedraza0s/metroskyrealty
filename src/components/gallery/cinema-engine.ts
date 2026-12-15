/**
 * WebGL side of the cinematic gallery: framed photographs placed in depth.
 * One world unit is one CSS pixel on the plane facing the camera.
 * Scroll is owned by the caller, which only passes a position in image units.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";

export interface CinemaPhoto {
  src: string;
  srcSet?: string;
}

interface CinemaOptions {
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
  front: MeshBasicMaterial;
  edge: MeshBasicMaterial;
  rim: MeshBasicMaterial;
  photo: Mesh;
  frame: Mesh;
  /** Slim glass pillars standing just in front of the frame's two sides. */
  pillars: [Mesh, Mesh];
  glass: ShaderMaterial;
  texture: Texture | null;
  loading: boolean;
}

const FOV = 32;
/** Room kept above the photograph, and for the controls below it (wide, narrow). */
const TOP_SPACE = 14;
const BOTTOM_SPACE = [96, 168] as const;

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

export function createCinema({ host, photos, onIndex, onContextLost }: CinemaOptions): Cinema {
  const compact = window.matchMedia("(max-width: 48rem), (pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
  renderer.domElement.className = "block size-full";
  host.append(renderer.domElement);

  const style = getComputedStyle(host);
  const token = (name: string) => new Color(style.getPropertyValue(name).trim());
  const emerald = token("--cinema-emerald");
  const trim = token("--cinema-trim");
  const edgeTone = token("--cinema-edge");
  const ivory = token("--cinema-ivory");

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000);
  const box = new BoxGeometry(1, 1, 1);
  const plane = new PlaneGeometry(1, 1);
  const rod = new CylinderGeometry(0.5, 0.5, 1, 24, 8, true);

  const panels: Panel[] = photos.map(() => {
    const front = new MeshBasicMaterial({ color: emerald, toneMapped: false });
    const edge = new MeshBasicMaterial({ color: edgeTone, toneMapped: false });
    const rim = new MeshBasicMaterial({ color: trim, toneMapped: false });
    const photo = new Mesh(box, [edge, edge, edge, edge, front, edge]);
    const frame = new Mesh(plane, rim);
    const glass = new ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      uniforms: { tint: { value: ivory }, rim: { value: ivory }, strength: { value: 1 }, bend: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const pillars: [Mesh, Mesh] = [new Mesh(rod, glass), new Mesh(rod, glass)];
    scene.add(frame, photo, ...pillars);
    return { front, edge, rim, photo, frame, pillars, glass, texture: null, loading: false };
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

  /*
   * One URL is chosen here rather than handing `srcset` to the image: that would
   * report density-corrected sizes, and the GPU upload needs the real ones.
   */
  const wanted = compact ? 1080 : Math.min(1920, window.innerWidth * Math.min(window.devicePixelRatio, 2) * 0.76);
  const pick = ({ src, srcSet }: CinemaPhoto) => {
    const candidates = (srcSet ?? "")
      .split(", ")
      .map((entry) => entry.split(" "))
      .filter(([, descriptor]) => descriptor?.endsWith("w"));
    const match = candidates.find(([, descriptor]) => parseInt(descriptor, 10) >= wanted) ?? candidates.at(-1);
    return match?.[0] ?? src;
  };
  const load = (photo: CinemaPhoto) => {
    const image = new Image();
    image.src = pick(photo);
    return image.decode().then(() => image);
  };

  /** Keeps GPU textures only for the photographs near the current one. */
  const radius = compact ? 1 : 2;
  const manageTextures = (centre: number) => {
    panels.forEach((panel, index) => {
      if (Math.abs(index - centre) > radius) {
        if (!panel.texture) return;
        panel.texture.dispose();
        panel.texture = null;
        panel.front.map = null;
        panel.front.needsUpdate = true;
        return;
      }
      if (panel.texture || panel.loading) return;
      panel.loading = true;
      load(photos[index])
        .then((image) => {
          // Scrolled far past while it was loading: do not keep it on the GPU.
          if (disposed || Math.abs(index - reported) > radius) return;
          const texture = new Texture(image);
          texture.colorSpace = SRGBColorSpace;
          texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          texture.needsUpdate = true;
          panel.texture = texture;
          panel.front.map = texture;
          panel.front.needsUpdate = true;
          request();
        })
        // A failed image leaves its panel plain; a later visit tries again.
        .catch(() => {})
        .finally(() => {
          panel.loading = false;
        });
    });
  };

  const layout = (position: number) => {
    const eased = withDwell(position);
    const narrow = width < 768;
    const availableWidth = width * (narrow ? 0.92 : 0.63);
    const bottom = BOTTOM_SPACE[narrow ? 1 : 0];
    const availableHeight = Math.max(160, height - TOP_SPACE - bottom);
    const centreY = (bottom - TOP_SPACE) / 2;
    // Slight life while a photograph is held.
    const drift = position - Math.round(position);
    layoutGlass(position);

    panels.forEach((panel, index) => {
      const distance = index - eased;
      const visible = Math.abs(distance) < 1.5;
      panel.photo.visible = visible;
      panel.frame.visible = visible;
      for (const pillar of panel.pillars) pillar.visible = visible && !narrow;
      if (!visible) return;

      // The panel takes the photograph's own shape, so nothing is cropped or stretched.
      const image = panel.texture?.image as HTMLImageElement | undefined;
      const aspect = image ? image.naturalWidth / image.naturalHeight : 1.75;
      const panelWidth = Math.min(availableWidth, availableHeight * aspect);
      const panelHeight = panelWidth / aspect;

      const side = index % 2 === 0 ? 1 : -1;
      const near = clamp(distance, -1, 1);
      const away = Math.abs(near);
      const x = side * away * width * 0.24;
      // Far enough that a resting neighbour does not sit under the caption.
      const y = centreY - distance * height * 0.98;
      const z = -away * Math.max(width, height) * 0.42;
      const yaw = -side * near * 0.55 + drift * 0.09;
      const pitch = near * 0.2;

      panel.photo.position.set(x, y, z);
      panel.photo.rotation.set(pitch, yaw, 0);
      panel.photo.scale.set(panelWidth, panelHeight, 18);
      panel.frame.position.set(x - Math.sin(yaw) * 12, y, z - Math.cos(yaw) * 12);
      panel.frame.rotation.copy(panel.photo.rotation);
      panel.frame.scale.set(panelWidth + (narrow ? 12 : 26), panelHeight + (narrow ? 12 : 26), 1);

      // They travel a little faster than the panel, which reads as depth.
      panel.pillars.forEach((pillar, end) => {
        const direction = end ? 1 : -1;
        pillar.position.set(
          x + direction * panelWidth * 0.48,
          y - direction * panelHeight * 0.34 - distance * height * 0.16,
          z + 46,
        );
        pillar.rotation.copy(panel.photo.rotation);
        pillar.scale.set(18, panelHeight * 0.5, 18);
      });
      panel.glass.uniforms.strength.value = 1.1 * (1 - away * 0.6);

      const light = 1 - away * 0.6;
      if (panel.texture) panel.front.color.setScalar(light);
      else panel.front.color.copy(emerald).multiplyScalar(light);
      panel.edge.color.copy(edgeTone).multiplyScalar(light);
      panel.rim.color.copy(trim).lerp(ivory, 0.45).multiplyScalar(light);
    });

    const index = clamp(Math.round(eased), 0, panels.length - 1);
    if (index !== reported) {
      reported = index;
      manageTextures(index);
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

  // Warm the browser cache for the rest, one at a time. Nothing goes to the GPU.
  void (async () => {
    for (const photo of photos) {
      if (disposed) return;
      await load(photo).catch(() => {});
    }
  })();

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
      for (const panel of panels) {
        panel.texture?.dispose();
        panel.front.dispose();
        panel.edge.dispose();
        panel.rim.dispose();
        panel.glass.dispose();
      }
      for (const pane of panes) pane.material.dispose();
      sheet.dispose();
      rod.dispose();
      box.dispose();
      plane.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
