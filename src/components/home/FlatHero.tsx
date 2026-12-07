"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown, Ruler, TriangleAlert } from "lucide-react";
import path from "./flat-camera.json";
import { asset } from "@/lib/preview";

type Three = typeof import("three");

// Each card shows what the camera is passing: the whole flat (its size), then the lease on the dining table.
const CAPTIONS = [
  {
    at: "top-[80svh] lg:top-[135vh]",
    title: "Fläche, Zimmer, Kanton.",
    text: "Das bestimmt, was eine Wohnung kostet. Wir vergleichen deine Miete mit Wohnungen wie deiner.",
    detail: (
      <span className="flex flex-wrap items-center gap-2">
        <Ruler size={18} strokeWidth={2} className="text-green-ink" aria-hidden />
        <span className="t-meta">Beispiel</span>
        {["81 m²", "3 Zimmer", "Kanton Zürich"].map((f) => (
          <span key={f} className="t-num rounded-full bg-green-soft px-3 py-1 text-[15px]/5 font-semibold">{f}</span>
        ))}
      </span>
    ),
  },
  {
    at: "top-[190svh] lg:top-[215vh]",
    title: "Und dein Vertrag?",
    text: "Klauseln, die nicht gelten, markieren wir und erklären sie dir in einfacher Sprache.",
    detail: (
      <span className="flex items-center gap-3 rounded-[12px] bg-yellow px-3 py-2">
        <TriangleAlert size={18} strokeWidth={2} className="shrink-0" aria-hidden />
        <span className="text-[15px]/5">
          Beispiel: <span className="font-semibold">§ 6 Depot: 4 Monatsmieten.</span> Erlaubt sind höchstens 3.
        </span>
      </span>
    ),
  },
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
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
    const t = track.current!;
    t.dataset.play = ""; // right away, so the phone layout settles while the stage is still below the fold
    // Placed from the first frame, not once three.js has loaded: otherwise the poster jumps up when the model arrives.
    const st = stage.current!;
    const sh = shift.current!;
    const h = hint.current!;
    let placing = 0;
    const place = () => {
      placing = 0;
      h.toggleAttribute("data-gone", scrollY > 40); // the hint has done its job once the visitor scrolls
      if (matchMedia("(min-width: 1024px)").matches) return; // desktop: draw() slides the model sideways
      sh.style.translate = phoneShift(st);
    };
    const book = () => {
      if (!placing) placing = requestAnimationFrame(place);
    };
    place();
    addEventListener("scroll", book, { passive: true });
    addEventListener("resize", book);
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
      cancelAnimationFrame(placing);
      removeEventListener("scroll", book);
      removeEventListener("resize", book);
      dispose();
      delete t.dataset.play;
    };
  }, []);

  // Phone stage while playing: the screen between the sticky header (56 px) and the tab bar (64 px + home indicator).
  const play = "max-lg:group-data-play/track:sticky max-lg:group-data-play/track:top-14 max-lg:group-data-play/track:aspect-auto max-lg:group-data-play/track:h-[calc(100svh-120px-env(safe-area-inset-bottom))]";

  return (
    <section aria-labelledby="hero" className="relative bg-green text-ink">
      {/* Phones: first, above the flat. Desktop: over the first screen of the pinned stage, scrolling away while it stays. */}
      <div className="relative mx-auto w-full max-w-(--page) px-4 pt-6 pb-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:z-10 lg:flex lg:h-[calc(100svh-72px)] lg:items-center lg:px-8 lg:py-0">
        <div className="lg:pointer-events-auto lg:w-[480px] min-[1800px]:w-[560px]">{children}</div>
      </div>

      <div ref={track} className="group/track relative max-lg:data-play:h-[260svh] lg:h-[300vh] motion-reduce:lg:h-auto">
        <div ref={stage} aria-hidden className={`relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] ${play} lg:sticky lg:top-[72px] lg:aspect-auto lg:h-[calc(100svh-72px)]`}>
          <div ref={shift} className="group absolute inset-0 lg:translate-x-[20%]">
            {/* Phones: object-contain, scaled to the 6:5 frame the live model uses (the poster is transparent round the model). */}
            {/* unoptimized: the file is already a tuned WebP; the optimizer re-encoded it at q75 and it looked blocky. */}
            <Image src={asset("/3d/flat-poster.webp")} alt="" fill preload unoptimized className="object-contain group-data-gl:opacity-0 max-lg:scale-[1.3333] lg:object-cover" />
            <div ref={host} className="absolute inset-0 opacity-0 group-data-gl:opacity-100" />
          </div>
        </div>

        {/* Desktop: the flat stands whole beside the headline, the first screen looks finished, and nothing says that
            scrolling flies the camera. Phones need no hint: the flat is cut off by the tab bar. Still, no bounce. */}
        <p
          ref={hint}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[calc(100svh-72px-80px)] hidden justify-center transition-opacity duration-300 data-gone:opacity-0 lg:group-data-play/track:flex"
        >
          <span className="flex items-center gap-2 rounded-full border border-white/70 bg-white/75 py-2 pr-4 pl-3 text-[15px]/5 font-semibold shadow-float backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-paper">
            <ChevronDown size={18} strokeWidth={2} aria-hidden />
            Scrollen und durch die Wohnung fliegen
          </span>
        </p>

        {CAPTIONS.map((c) => (
          <div key={c.title} className={`absolute inset-x-0 hidden max-lg:group-data-play/track:block lg:block motion-reduce:lg:hidden ${c.at}`}>
            <div className="mx-auto max-w-(--page) px-4 lg:px-8">
              {/* Glass over the moving scene: the flat stays visible behind; solid paper for reduced transparency. */}
              <p className="max-w-[400px] rounded-card border border-white/70 bg-white/75 p-5 shadow-float backdrop-blur-xl backdrop-saturate-150 lg:p-7 [@media(prefers-reduced-transparency:reduce)]:bg-paper [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none">
                <span className="t-h3 block">{c.title}</span>
                <span className="mt-2 block text-base/6 text-ink-2 lg:text-lg/7">{c.text}</span>
                <span className="mt-4 block">{c.detail}</span>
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
// Phones frame the flat in 6:5 across the full width (the poster's max-lg:scale-[1.3333] matches it).
const PHONE_FRAME = 1.2;

/**
 * Phones, before the stage pins: centre the flat in the part of the stage above the tab bar, not under it.
 * Measured against where the pinned stage ends (header + stage, both fixed in svh), not innerHeight: on phones
 * innerHeight changes while the address bar slides in and out, and the flat would jump with it.
 * Capped at the room above the 6:5 frame: further up, the stage's overflow-hidden cut off the top of the flat.
 */
function phoneShift(stage: HTMLElement) {
  const { top, width, height } = stage.getBoundingClientRect();
  const room = Math.max(0, (height - width / PHONE_FRAME) / 2);
  return `0 ${Math.max(-room, Math.min(0, (HEADER.phone - top) / 2))}px`;
}

type Els = { track: HTMLElement; stage: HTMLElement; shift: HTMLElement; host: HTMLElement };

function mount(THREE: Three, loader: import("three/addons/loaders/GLTFLoader.js").GLTFLoader, { track, stage, shift, host }: Els) {
  let renderer: import("three").WebGLRenderer;
  try {
    // Phones: no MSAA and a lower pixel ratio; their dense screens hide the edges, their GPUs feel every pixel.
    renderer = new THREE.WebGLRenderer({ antialias: matchMedia("(min-width: 1024px)").matches, alpha: true, powerPreference: "high-performance" });
  } catch {
    return () => {}; // no WebGL: the poster stays
  }
  const desktop = matchMedia("(min-width: 1024px)");
  renderer.setPixelRatio(Math.min(devicePixelRatio, desktop.matches ? 2 : 1.25));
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
    // All layout reads first, then the writes: reading after a style write would force a layout on every frame.
    target = progress();
    if (!ready) return; // model still loading: the poster is placed, nothing to render yet
    // Ease towards the scroll position: trackpads and wheels arrive in steps, the camera should not.
    shown = shown < 0 ? target : shown + (target - shown) * 0.12;
    if (Math.abs(target - shown) < 1e-4) shown = target;
    const t = shown * shown * (3 - 2 * shown);
    camera.position.copy(eyes.getPoint(t));
    camera.lookAt(aims.getPoint(t, aim));
    renderer.render(scene, camera);
    // Until the camera moves, the poster shows the same picture. iOS Safari showed the canvas blank while its
    // toolbar collapsed on the first scroll; the poster, a plain image, stays put. Same frame, so the swap is instant.
    if (shown > 0) shift.dataset.gl = "";
    else delete shift.dataset.gl;
    // The model starts right of the headline and slides to the centre over the first third of the scroll.
    if (desktop.matches) shift.style.translate = `${20 * (1 - Math.min(1, shown / 0.3))}% 0`; // replaces Tailwind's lg:translate-x
    if (shown !== target) frame = requestAnimationFrame(draw);
  };
  // A scroll only books the next frame; measuring and drawing happen there, at most once per frame.
  const request = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    const aspect = width / height;
    // Desktop matches the poster's object-cover (below 16:10 the height is fixed, above it the width is). Phones fit
    // the width of a 6:5 frame: the flat fills the tall screen and only its outer walls leave the sides.
    const frameAspect = desktop.matches ? 1.6 : PHONE_FRAME;
    const fitWidth = aspect > 1.6 || !desktop.matches;
    camera.fov = fitWidth ? (2 * Math.atan((Math.tan((path.fov * Math.PI) / 360) * frameAspect) / aspect) * 180) / Math.PI : path.fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    shown = -1;
    // Now, not next frame: setSize clears the canvas, and the cleared canvas would show until then.
    cancelAnimationFrame(frame);
    draw();
  };

  loader.load(asset(`/3d/${desktop.matches ? "desktop" : "mobile"}/flat.gltf`), (gltf) => {
    const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), desktop.matches ? 16 : 4);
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
