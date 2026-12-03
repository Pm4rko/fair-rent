"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import path from "./flat-camera.json";
import { asset } from "@/lib/preview";

type Three = typeof import("three");

const CAPTIONS = [
  { at: "lg:top-[135vh]", title: "Fläche, Zimmer, Kanton.", text: "Das prägt, was eine Wohnung kostet. Wir vergleichen deine Miete mit Wohnungen wie deiner." },
  { at: "lg:top-[215vh]", title: "Und dein Vertrag?", text: "Klauseln, die nicht gelten, markieren wir und erklären sie in einfacher Sprache." },
];

/**
 * Hero: a baked Blender model of a flat. Scrolling flies the camera from above the cut-away into the dining room.
 * Desktop pins the stage for two screens; phones get a 4:3 strip that plays as it scrolls past.
 * The path-traced poster is the first frame and stays for reduced motion, data saver or no WebGL.
 */
export function FlatHero({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shift = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
    let dispose = () => {};
    let gone = false;
    // After the poster has painted: the model never competes with the first screen.
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    idle(() =>
      Promise.all([import("three"), import("three/addons/loaders/GLTFLoader.js")]).then(([T, { GLTFLoader }]) => {
        if (!gone) dispose = mount(T, new GLTFLoader(), { track: track.current!, stage: stage.current!, shift: shift.current!, host: host.current! });
      }),
    );
    return () => {
      gone = true;
      dispose();
    };
  }, []);

  return (
    <section aria-labelledby="hero" className="relative bg-green text-ink">
      <div ref={track} className="relative lg:h-[300vh] motion-reduce:lg:h-auto">
        <div ref={stage} aria-hidden className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:sticky lg:top-[72px] lg:aspect-auto lg:h-[calc(100svh-72px)]">
          <div ref={shift} className="group absolute inset-0 lg:translate-x-[20%]">
            <Image src={asset("/3d/flat-poster.webp")} alt="" fill preload sizes="100vw" className="object-cover transition-opacity duration-700 group-data-gl:opacity-0" />
            <div ref={host} className="absolute inset-0 opacity-0 transition-opacity duration-700 group-data-gl:opacity-100" />
          </div>
        </div>

        {/* Over the first screen on desktop (scrolls away while the stage stays), below the strip on phones. */}
        <div className="relative mx-auto w-full max-w-[1344px] px-4 pb-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:flex lg:h-[calc(100svh-72px)] lg:items-center lg:px-8 lg:pb-0">
          <div className="lg:pointer-events-auto lg:w-[480px]">{children}</div>
        </div>

        {CAPTIONS.map((c) => (
          <div key={c.title} className={`absolute inset-x-0 hidden lg:block motion-reduce:lg:hidden ${c.at}`}>
            <div className="mx-auto max-w-[1344px] px-8">
              <p className="max-w-[380px] rounded-card bg-yellow p-7 shadow-float">
                <span className="t-h3 block">{c.title}</span>
                <span className="mt-2 block text-lg/7">{c.text}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const HEADER = 72; // the sticky desktop header (DesktopNav, lg:h-[72px]); the stage pins below it

type Els = { track: HTMLElement; stage: HTMLElement; shift: HTMLElement; host: HTMLElement };

function mount(THREE: Three, loader: import("three/addons/loaders/GLTFLoader.js").GLTFLoader, { track, stage, shift, host }: Els) {
  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return () => {}; // no WebGL: the poster stays
  }
  const desktop = matchMedia("(min-width: 1024px)");
  renderer.setPixelRatio(Math.min(devicePixelRatio, desktop.matches ? 2 : 1.5));
  host.appendChild(renderer.domElement);

  // The Blender path is Z up; three is Y up: (x, y, z) -> (x, z, -y), as the glTF exporter does.
  const v = ([x, y, z]: number[]) => new THREE.Vector3(x, z, -y);
  const eyes = new THREE.CatmullRomCurve3(path.keys.map((k) => v(k.pos)), false, "centripetal");
  const aims = new THREE.CatmullRomCurve3(path.keys.map((k) => v(k.target)), false, "centripetal");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(path.fov, 1, 0.05, 80);
  const aim = new THREE.Vector3();

  let target = 0;
  let shown = -1;
  let frame = 0;
  let ready = false;

  const progress = () => {
    // Desktop: over the pinned run of the track. Phones: while the strip scrolls out of view.
    const top = (desktop.matches ? HEADER : 0) - track.getBoundingClientRect().top;
    const run = desktop.matches ? track.offsetHeight - stage.offsetHeight : stage.offsetHeight;
    return Math.min(1, Math.max(0, top / Math.max(1, run)));
  };
  const draw = () => {
    frame = 0;
    // Ease towards the scroll position: trackpads and wheels arrive in steps, the camera should not.
    shown = shown < 0 ? target : shown + (target - shown) * 0.12;
    if (Math.abs(target - shown) < 1e-4) shown = target;
    const t = shown * shown * (3 - 2 * shown);
    camera.position.copy(eyes.getPoint(t));
    camera.lookAt(aims.getPoint(t, aim));
    renderer.render(scene, camera);
    // The model starts right of the headline and slides to the centre over the first third of the scroll.
    const s = desktop.matches ? 20 * (1 - Math.min(1, shown / 0.3)) : 0;
    shift.style.translate = `${s}% 0`; // `translate`, not `transform`: it replaces Tailwind's lg:translate-x
    if (shown !== target) frame = requestAnimationFrame(draw);
  };
  const request = () => {
    target = progress();
    if (ready && !frame) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    const aspect = width / height;
    // Matches the poster's object-cover: below 16:10 the height is fixed, above it the width is.
    camera.fov = aspect > 1.6 ? (2 * Math.atan((Math.tan((path.fov * Math.PI) / 360) * 1.6) / aspect) * 180) / Math.PI : path.fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    shown = -1;
    request();
  };

  loader.load(asset(`/3d/${desktop.matches ? "desktop" : "mobile"}/flat.gltf`), (gltf) => {
    const aniso = renderer.capabilities.getMaxAnisotropy();
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const old = o.material as import("three").MeshStandardMaterial;
      // Light is baked into the textures: unlit materials, one-sided so the ceiling and glass vanish from outside.
      if (old.map) old.map.anisotropy = aniso;
      o.material = new THREE.MeshBasicMaterial({ map: old.map, color: old.map ? 0xffffff : old.color });
      old.dispose();
    });
    scene.add(gltf.scene);
    ready = true;
    resize();
    shift.dataset.gl = ""; // crossfade: the live model in, the poster out
  });

  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  addEventListener("scroll", request, { passive: true });
  desktop.addEventListener("change", resize);

  return () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    removeEventListener("scroll", request);
    desktop.removeEventListener("change", resize);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
