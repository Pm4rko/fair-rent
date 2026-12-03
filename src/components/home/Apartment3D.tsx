"use client";

import { useEffect, useRef } from "react";

type Three = typeof import("three");

/**
 * Hero scene: a 3½-room flat as a cut-away model. It builds itself from the slab up, then turns slowly;
 * drag to spin it (the release velocity carries on and decays back to the idle turn).
 * three.js loads after hydration, so it never blocks the first paint. Under reduced motion: one still frame.
 */
export function Apartment3D({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dispose = () => {};
    let gone = false;
    import("three").then((T) => {
      if (!gone && host.current) dispose = mount(T, host.current);
    });
    return () => {
      gone = true;
      dispose();
    };
  }, []);
  return <div ref={host} aria-hidden className={className} />;
}

const C = { wall: 0xffffff, slab: 0xe1e9e2, floor: 0xfef9cb, forest: 0x0d371a, green: 0x2bad50, soft: 0xdff8e1, yellow: 0xefd127, line: 0x0d371a };
const H = 1.3; // wall height
const T = 0.14; // wall thickness

// [width, height, depth, x, z, colour, y] — every box stands on y (default: the floor).
type Box = [number, number, number, number, number, number, number?];
const walls: Box[] = [
  // back wall with two windows (sill + lintel around each opening)
  [1.2, H, T, -3.4, -3, C.wall], [2.4, H, T, -0.4, -3, C.wall], [1.4, H, T, 3.3, -3, C.wall],
  [1.2, 0.45, T, -2.2, -3, C.wall], [1.2, 0.2, T, -2.2, -3, C.wall, H - 0.2],
  [1.8, 0.45, T, 1.7, -3, C.wall], [1.8, 0.2, T, 1.7, -3, C.wall, H - 0.2],
  // left wall with one window
  [T, H, 2, -4, -2, C.wall], [T, H, 1.6, -4, 2.2, C.wall],
  [T, 0.45, 2.4, -4, 0.2, C.wall], [T, 0.2, 2.4, -4, 0.2, C.wall, H - 0.2],
  // front and right walls cut low, so you look in
  [8, 0.22, T, 0, 3, C.wall], [T, 0.22, 6, 4, 0, C.wall],
  // inside: living | bedroom, bedroom | hall + bath
  [T, H, 2.5, 0.6, -1.75, C.wall], [0.6, H, T, 0.9, 0.6, C.wall], [1.6, H, T, 3.2, 0.6, C.wall], [T, H, 1.6, 2.4, 1.4, C.wall],
];
const furniture: Box[] = [
  [2.4, 0.02, 1.6, -2.2, 1, C.yellow], // rug
  [2.2, 0.32, 0.8, -2.2, 2.3, C.green], [2.2, 0.62, 0.22, -2.2, 2.75, C.green], // sofa
  [1, 0.24, 0.5, -2.2, 1, C.forest], // low table
  [2.6, 0.6, 0.6, -2.6, -2.6, C.forest], [2.6, 0.04, 0.64, -2.6, -2.6, C.wall, 0.64], // kitchen
  [1.1, 0.04, 0.7, -0.6, -1, C.wall, 0.48], [0.08, 0.48, 0.08, -0.6, -1, C.forest], // table on one leg
  [1.6, 0.3, 2, 2.4, -1.85, C.soft], [1.6, 0.1, 1.3, 2.4, -1.45, C.wall, 0.34], // bed + duvet
  [0.55, 0.12, 0.3, 2.05, -2.6, C.yellow, 0.34], [0.55, 0.12, 0.3, 2.75, -2.6, C.yellow, 0.34], // pillows
  [0.5, 1.1, 1.2, 3.65, -0.3, C.forest], // wardrobe
  [0.75, 0.45, 1.5, 3.55, 1.9, C.wall], [0.5, 0.75, 0.4, 2.85, 2.6, C.wall], // tub, basin
];
const plants: [number, number][] = [[-3.6, 2.5], [0.2, -2.6], [1.1, 2.5]];

function mount(THREE: Three, el: HTMLElement) {
  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return () => {}; // no WebGL: the forest band stays as it is
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(15, 13, 15);
  camera.lookAt(0, 0.2, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, C.forest, 1.6));
  const sun = new THREE.DirectionalLight(0xfff3dc, 2.4);
  sun.position.set(-6, 12, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const flat = new THREE.Group();
  scene.add(flat);
  const grid = new THREE.GridHelper(40, 40, C.green, C.green);
  (grid.material as import("three").Material).transparent = true;
  (grid.material as import("three").Material).opacity = 0.22;
  grid.position.y = -0.32;
  scene.add(grid);

  const mats = new Map<number, import("three").Material>();
  const mat = (c: number) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })).get(c)!;
  const edgeMat = new THREE.LineBasicMaterial({ color: C.line, transparent: true, opacity: 0.35 });

  // Each part grows up from its base; `at` is when it starts (seconds), so the flat assembles in order.
  const parts: { obj: import("three").Object3D; at: number }[] = [];
  const add = (geo: import("three").BufferGeometry, color: number, x: number, y: number, z: number, at: number, edges = false) => {
    const mesh = new THREE.Mesh(geo, mat(color));
    mesh.castShadow = mesh.receiveShadow = true;
    if (edges) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));
    mesh.position.set(x, y, z);
    flat.add(mesh);
    parts.push({ obj: mesh, at });
  };
  const box = ([w, h, d, x, z, color, y = 0.04]: Box, at: number, edges = false) =>
    add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, x, y, z, at, edges);

  box([8.6, 0.3, 6.6, 0, 0, C.slab, -0.3], 0, true);
  box([8.2, 0.04, 6.2, 0, 0, C.floor, 0], 0.15);
  walls.forEach((w, i) => box(w, 0.3 + i * 0.03, true));
  furniture.forEach((f, i) => box(f, 0.9 + i * 0.05));
  plants.forEach(([x, z], i) => {
    add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 20).translate(0, 0.15, 0), C.wall, x, 0.04, z, 1.5 + i * 0.08);
    add(new THREE.SphereGeometry(0.28, 20, 14).translate(0, 0.55, 0), C.green, x, 0.04, z, 1.55 + i * 0.08);
  });
  // Warm light in the windows.
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff59d });
  for (const [w, x, z, ry] of [[1.2, -2.2, -3, 0], [1.8, 1.7, -3, 0], [2.4, -4, 0.2, Math.PI / 2]])
    flat.add(new THREE.Mesh(new THREE.PlaneGeometry(w, H - 0.65), glow).translateX(x).translateY(0.45 + (H - 0.65) / 2).translateZ(z).rotateY(ry));

  // Spin: idle drift, a drag sets it directly, the release velocity decays back to the drift.
  const IDLE = 0.08; // rad/s
  let angle = -0.5, vel = IDLE, dragX: number | null = null, lastT = 0;
  const canvas = renderer.domElement;
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  const down = (e: PointerEvent) => {
    dragX = e.clientX;
    lastT = e.timeStamp;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (dragX === null) return;
    const d = (e.clientX - dragX) * 0.008;
    angle += d;
    vel = d / Math.max((e.timeStamp - lastT) / 1000, 1 / 120);
    dragX = e.clientX;
    lastT = e.timeStamp;
    if (reduce) render();
  };
  const up = () => {
    dragX = null;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  let start = -1, prev = 0, raf = 0, visible = true;
  function render() {
    flat.rotation.y = angle;
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    if (start < 0) start = prev = now;
    const t = (now - start) / 1000, dt = Math.min((now - prev) / 1000, 0.05);
    prev = now;
    for (const p of parts) p.obj.scale.y = Math.max(ease((t - p.at) / 0.6), 0.001);
    if (dragX === null) {
      vel += (IDLE - vel) * Math.min(dt * 2.5, 1);
      angle += vel * dt;
    }
    render();
    raf = visible ? requestAnimationFrame(frame) : 0;
  }

  const resize = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Keep the whole model in frame on tall phone crops.
    camera.zoom = Math.min(1.1, camera.aspect / 1.05);
    camera.updateProjectionMatrix();
    if (reduce || !raf) render();
  };
  if (!reduce) for (const p of parts) p.obj.scale.y = 0.001; // nothing shows before the build starts
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(frame);
  });
  if (!reduce) io.observe(el);
  else render();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    scene.traverse((o) => {
      if ("geometry" in o) (o.geometry as import("three").BufferGeometry).dispose();
    });
    [...mats.values(), edgeMat, glow, grid.material as import("three").Material].forEach((m) => m.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
