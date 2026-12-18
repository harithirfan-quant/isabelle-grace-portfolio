"use client";

import { useEffect, useRef } from "react";
import { Desktop } from "./desktop";
import type { Corners, DisplayHandle } from "./display-scene";

/**
 * The homepage hero. On a wide screen with motion allowed, the section is
 * tall and its stage is pinned: scrolling pulls the camera back from the
 * desktop to a 3D display with a keyboard and mouse, and the HTML desktop is
 * mapped onto the display's screen with a CSS perspective transform, so it
 * stays sharp and clickable the whole way.
 *
 * Phones, reduced motion and narrow windows get the desktop as one still
 * screen. Without WebGL (or on a low-power machine) the pull-back still runs,
 * with a plain CSS frame in place of the 3D display.
 */

const TALL_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

function canRun3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) < 4) return false;
  if ((nav.deviceMemory ?? 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** CSS matrix3d that maps a w x h box (origin top left) onto four corners. */
function quadMatrix(w: number, h: number, q: Corners) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, k;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) {
    a = x1 - x0; b = x3 - x0; c = x0;
    d = y1 - y0; e = y3 - y0; f = y0;
    g = 0; k = 0;
  } else {
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den;
    k = (dx1 * sy - sx * dy1) / den;
    a = x1 - x0 + g * x1; b = x3 - x0 + k * x3; c = x0;
    d = y1 - y0 + g * y1; e = y3 - y0 + k * y3; f = y0;
  }
  // Unit square to pixels: divide the u terms by w and the v terms by h.
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(8)).join(",")})`;
}

/** The frame the CSS fallback pulls back to: centred, upper part of the view. */
function fallbackCorners(w: number, h: number, t: number): Corners {
  const endW = w * 0.56;
  const endH = h * 0.56;
  const endX = (w - endW) / 2;
  const endY = h * 0.12;
  const cw = w + (endW - w) * t;
  const ch = h + (endH - h) * t;
  const x = endX * t;
  const y = endY * t;
  return [
    [x, y],
    [x + cw, y],
    [x + cw, y + ch],
    [x, y + ch],
  ];
}

export function MacHero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const host = canvasHostRef.current;
    const layer = layerRef.current;
    const bezel = bezelRef.current;
    if (!track || !stage || !host || !layer || !bezel) return;

    const mq = window.matchMedia(TALL_QUERY);
    let scene: DisplayHandle | null = null;
    let loading = false;
    let raf = 0;
    let disposed = false;
    const allow3D = canRun3D();

    const size = () => ({ w: stage.clientWidth, h: stage.clientHeight });

    function progress() {
      const rect = track!.getBoundingClientRect();
      const run = track!.offsetHeight - stage!.clientHeight;
      if (run <= 0) return 0;
      return clamp(-rect.top / run);
    }

    function frame() {
      raf = 0;
      if (!mq.matches) {
        layer!.style.transform = "";
        bezel!.style.opacity = "0";
        stage!.style.setProperty("--pull", "0");
        return;
      }
      const rect = track!.getBoundingClientRect();
      if (rect.bottom < 0) return; // scrolled past; nothing to draw
      const t = ease(clamp((progress() - 0.04) / 0.78));
      const { w, h } = size();
      stage!.style.setProperty("--pull", t.toFixed(4));
      let q: Corners;
      if (scene) {
        q = scene.render(t);
        bezel!.style.opacity = "0";
      } else {
        q = fallbackCorners(w, h, t);
        const [[x, y], [x2], , [, y3]] = q;
        Object.assign(bezel!.style, {
          left: `${x - 14}px`,
          top: `${y - 14}px`,
          width: `${x2 - x + 28}px`,
          height: `${y3 - y + 28}px`,
          opacity: allow3D && loading ? "0" : String(t),
        });
      }
      layer!.style.transform = t < 0.0005 ? "" : quadMatrix(w, h, q);
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    function load3D() {
      if (loading || scene || !allow3D || !mq.matches) return;
      loading = true;
      import("./display-scene")
        .then(({ mountDisplay }) => {
          if (disposed) return;
          const { w, h } = size();
          scene = mountDisplay(host!, w, h);
          host!.style.opacity = "1";
          schedule();
        })
        .catch(() => {
          loading = false;
        });
    }

    const onResize = () => {
      const { w, h } = size();
      scene?.resize(w, h);
      schedule();
    };
    const onMq = () => {
      if (mq.matches) load3D();
      schedule();
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onMq);

    // Start loading the 3D scene once the page is idle.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    const idleId = idle ? idle(load3D, { timeout: 2000 }) : window.setTimeout(load3D, 400);
    schedule();

    return () => {
      disposed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onMq);
      if (raf) cancelAnimationFrame(raf);
      if (!idle) window.clearTimeout(idleId);
      scene?.dispose();
    };
  }, []);

  return (
    <section ref={trackRef} aria-label="Desktop" className="relative h-[100svh] min-h-[600px] lg:motion-safe:h-[270vh]">
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden bg-background lg:motion-safe:h-screen"
        style={{ ["--pull" as string]: 0 }}
      >
        {/* The room behind the display. Hidden under the desktop at the start. */}
        <div aria-hidden className="absolute inset-0 hidden lg:motion-safe:block">
          <div
            className="absolute inset-[-6%] bg-cover bg-center"
            style={{ backgroundImage: "url(/mac/room.webp)", filter: "blur(18px) saturate(1.05)" }}
          />
          <div className="absolute inset-0 bg-[#fdf2f8]/25" />
          <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-transparent to-background" />
        </div>

        <div
          ref={canvasHostRef}
          aria-hidden
          className="absolute inset-0 opacity-0 transition-opacity duration-300"
        />

        <div
          ref={bezelRef}
          aria-hidden
          className="pointer-events-none absolute rounded-[18px] border border-black/10 bg-gradient-to-b from-[#f2f2f4] to-[#d6d7db] opacity-0"
        />

        <div ref={layerRef} className="absolute inset-0 origin-top-left">
          <Desktop />
        </div>
      </div>
    </section>
  );
}
