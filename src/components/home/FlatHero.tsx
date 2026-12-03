"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import path from "./flat-camera.json";
import { asset } from "@/lib/preview";

type Three = typeof import("three");

const CAPTIONS = [
  { at: "top-[80svh] lg:top-[135vh]", title: "Fläche, Zimmer, Kanton.", text: "Das prägt, was eine Wohnung kostet. Wir vergleichen deine Miete mit Wohnungen wie deiner." },
  { at: "top-[190svh] lg:top-[215vh]", title: "Und dein Vertrag?", text: "Klauseln, die nicht gelten, markieren wir und erklären sie in einfacher Sprache." },
];

/**
 * Hero: a baked Blender model of a flat. Scrolling flies the camera from above the cut-away into the dining room.
 * Desktop pins the stage under the headline for two screens. Phones show headline and form first, then pin the stage
 * full screen for the flight, so a quick swipe cannot skip it (`data-play`, set once the animation will run).
 * Without it (reduced motion, data saver, no WebGL) phones keep a still 4:3 strip with the path-traced poster.
 */
export function FlatHero({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shift = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
    const t = track.current!;
    t.dataset.play = ""; // right away, so the phone layout settles while the stage is still below the fold
    let dispose = () => {};
    let gone = false;
    // After the poster has painted: the model never competes with the first screen.
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    idle(() =>
      Promise.all([import("three"), import("three/addons/loaders/GLTFLoader.js")]).then(([T, { GLTFLoader }]) => {
        if (gone) return;
        dispose = mount(T, new GLTFLoader(), { track: t, stage: stage.current!, shift: shift.current!, host: host.current! });
      }),
    );
    return () => {
      gone = true;
      dispose();
      delete t.dataset.play;
    };
  }, []);

  // Phone stage while playing: the screen between the sticky header (56 px) and the tab bar (64 px + home indicator).
  const play = "max-lg:group-data-play/track:sticky max-lg:group-data-play/track:top-14 max-lg:group-data-play/track:aspect-auto max-lg:group-data-play/track:h-[calc(100svh-120px-env(safe-area-inset-bottom))]";

  return (
    <section aria-labelledby="hero" className="relative bg-green text-ink">
      {/* Phones: first, above the flat. Desktop: over the first screen of the pinned stage, scrolling away while it stays. */}
      <div className="relative mx-auto w-full max-w-[1344px] px-4 pt-6 pb-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:z-10 lg:flex lg:h-[calc(100svh-72px)] lg:items-center lg:px-8 lg:py-0">
        <div className="lg:pointer-events-auto lg:w-[480px]">{children}</div>
      </div>

      <div ref={track} className="group/track relative max-lg:data-play:h-[260svh] lg:h-[300vh] motion-reduce:lg:h-auto">
        <div ref={stage} aria-hidden className={`relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] ${play} lg:sticky lg:top-[72px] lg:aspect-auto lg:h-[calc(100svh-72px)]`}>
          <div ref={shift} className="group absolute inset-0 lg:translate-x-[20%]">
            {/* Phones: the whole flat fits the tall screen (the poster is transparent round the model). */}
            <Image src={asset("/3d/flat-poster.webp")} alt="" fill preload sizes="100vw" className="object-contain transition-opacity duration-700 group-data-gl:opacity-0 lg:object-cover" />
            <div ref={host} className="absolute inset-0 opacity-0 transition-opacity duration-700 group-data-gl:opacity-100" />
          </div>
        </div>

        {CAPTIONS.map((c) => (
          <div key={c.title} className={`absolute inset-x-0 hidden max-lg:group-data-play/track:block lg:block motion-reduce:lg:hidden ${c.at}`}>
            <div className="mx-auto max-w-[1344px] px-4 lg:px-8">
              <p className="max-w-[380px] rounded-card bg-yellow p-5 shadow-float lg:p-7">
                <span className="t-h3 block">{c.title}</span>
                <span className="mt-2 block text-base/6 lg:text-lg/7">{c.text}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// The sticky header (DesktopNav: h-14 on phones, lg:h-[72px]); the stage pins below it.
const HEADER = { phone: 56, desktop: 72 };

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
    // Over the pinned run of the track: from the stage reaching the header to the end of the track.
    const top = (desktop.matches ? HEADER.desktop : HEADER.phone) - track.getBoundingClientRect().top;
    const run = track.offsetHeight - stage.offsetHeight;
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
    // Matches the poster: desktop object-cover (below 16:10 the height is fixed, above it the width is); phones
    // object-contain (the width of the 16:10 frame always fits, a tall screen shows more above and below).
    const fitWidth = aspect > 1.6 || !desktop.matches;
    camera.fov = fitWidth ? (2 * Math.atan((Math.tan((path.fov * Math.PI) / 360) * 1.6) / aspect) * 180) / Math.PI : path.fov;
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
