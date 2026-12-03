"use client";

import { useEffect, useRef } from "react";

/*
 * Hero art: "Start with payroll. Grow into an ERP." told in particles.
 * Thousands of dots start scattered, then assemble into plates one after
 * another: Payroll first, the Dcode platform underneath, then Sales and
 * Purchasing on top. The stack turns slowly in 3D and dots shy away from
 * the pointer. Canvas 2D, no dependencies. With reduced motion it draws the
 * finished stack once and stays still.
 */

type Plate = { y: number; half: number; grid: number; ink: boolean; delay: number; label: string };

// World units: y is up, plates are flat squares in the x/z plane.
const PLATES: Plate[] = [
  { y: -1.42, half: 0.95, grid: 26, ink: true, delay: 0.9, label: "DCODE PLATFORM" },
  { y: -0.42, half: 0.64, grid: 18, ink: false, delay: 0.15, label: "PAYROLL" },
  { y: 0.42, half: 0.64, grid: 18, ink: false, delay: 1.7, label: "SALES" },
  { y: 1.26, half: 0.64, grid: 18, ink: false, delay: 2.4, label: "PURCHASING" },
];

const PITCH = 0.38; // camera looks down on the plates
const SPIN = 0.22; // radians per second
const FOCAL = 7;
// The stack sits below the camera's eye line, so every plate shows its top face.
const EYE = 0.75;
const REPEL_RADIUS = 110;

type Dot = {
  plate: number;
  u: number;
  v: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  jitter: number;
};

/** Points on a rounded square, in plate-local units. */
function plateDots(p: Plate): [number, number][] {
  const out: [number, number][] = [];
  const r = p.half * 0.32;
  const inner = p.half - r;
  for (let i = 0; i < p.grid; i++) {
    for (let j = 0; j < p.grid; j++) {
      const u = -p.half + (2 * p.half * i) / (p.grid - 1);
      const v = -p.half + (2 * p.half * j) / (p.grid - 1);
      const du = Math.max(0, Math.abs(u) - inner);
      const dv = Math.max(0, Math.abs(v) - inner);
      if (du * du + dv * dv <= r * r) out.push([u, v]);
    }
  }
  return out;
}

export function ModuleStack({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let unit = 1;
    let colors = { ink: "#111317", accent: "#f97316", label: "#6b6b73", mono: "monospace" };

    const dots: Dot[] = [];
    PLATES.forEach((p, i) => {
      for (const [u, v] of plateDots(p)) {
        dots.push({
          plate: i,
          u,
          v,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          sx: Math.random(),
          sy: Math.random(),
          jitter: Math.random() * 0.35,
        });
      }
    });

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const get = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
      colors = {
        ink: get("--color-ink", "#111317"),
        accent: get("--color-signal-bright", "#f97316"),
        label: get("--color-muted", "#6b6b73"),
        mono: get("--font-geist-mono", "monospace"),
      };
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (w >= 1024) {
        unit = Math.min(w * 0.42, h * 0.9) * 0.26;
        cx = w * 0.74;
        cy = h * 0.47 - EYE * unit;
      } else {
        // Narrow screens: the stack sits above the text, centred in the gap between the header and
        // the eyebrow (about 130px to 390px from the top), and never taller than that gap allows.
        unit = Math.min(w * 0.8, 340) * 0.22;
        cx = w * 0.5;
        cy = 260 - 0.66 * unit - EYE * unit;
      }
    };

    // Projection of a plate-local point at time t, in CSS pixels.
    const project = (plateIndex: number, u: number, v: number, t: number) => {
      const p = PLATES[plateIndex];
      const a = t * SPIN + 0.6;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const bob = Math.sin(t * 0.9 + plateIndex * 1.3) * 0.035;
      const x1 = u * ca - v * sa;
      const z1 = u * sa + v * ca;
      const y1 = p.y + bob - EYE;
      // Tilt the scene so far edges rise: the camera looks down onto the top faces.
      const y2 = y1 * Math.cos(PITCH) + z1 * Math.sin(PITCH);
      const z2 = -y1 * Math.sin(PITCH) + z1 * Math.cos(PITCH);
      const s = FOCAL / (FOCAL + z2);
      return { x: cx + x1 * s * unit, y: cy - y2 * s * unit, s };
    };

    const pointer = { x: -9999, y: -9999 };
    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const draw = (t: number, intro: number) => {
      ctx.clearRect(0, 0, w, h);
      const fade = Math.min(1, intro / 0.6);
      // Two passes keep fillStyle changes to two per frame.
      for (const pass of [true, false]) {
        ctx.fillStyle = pass ? colors.ink : colors.accent;
        for (const d of dots) {
          if (PLATES[d.plate].ink !== pass) continue;
          const pr = project(d.plate, d.u, d.v, t);
          const size = Math.max(1.2, 2.2 * pr.s);
          ctx.globalAlpha = fade * Math.min(1, 0.35 + (pr.s - 0.8) * 1.6);
          ctx.fillRect(d.x - size / 2, d.y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;

      // Labels fade in once a plate has formed, beside its right-most corner.
      ctx.font = `500 11px ${colors.mono}`;
      ctx.textBaseline = "middle";
      PLATES.forEach((p, i) => {
        const shown = Math.max(0, Math.min(1, (intro - p.delay - 1.4) / 0.6));
        if (shown <= 0) return;
        let best = { x: -Infinity, y: 0 };
        for (const [u, v] of [
          [p.half, p.half],
          [p.half, -p.half],
          [-p.half, p.half],
          [-p.half, -p.half],
        ]) {
          const c = project(i, u, v, t);
          if (c.x > best.x) best = c;
        }
        if (best.x + 130 > w) return; // no room: skip rather than clip
        ctx.globalAlpha = shown;
        ctx.fillStyle = colors.label;
        ctx.fillRect(best.x + 10, best.y - 0.5, 14, 1);
        ctx.fillText(p.label, best.x + 30, best.y);
      });
      ctx.globalAlpha = 1;
    };

    // Reduced motion: the finished stack, drawn once (again on resize or theme change).
    const drawStill = () => {
      const t = 1.2;
      for (const d of dots) {
        const pr = project(d.plate, d.u, d.v, t);
        d.x = pr.x;
        d.y = pr.y;
      }
      draw(t, 99);
    };

    let raf = 0;
    let running = false;
    let last = 0;
    let clock = 0;

    const advance = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      clock += dt;
      const t = clock;
      for (const d of dots) {
        const delay = PLATES[d.plate].delay + d.jitter;
        let tx: number;
        let ty: number;
        if (t < delay) {
          // Waiting: drift gently where the dot started.
          tx = d.sx * w + Math.sin(t * 0.8 + d.sy * 9) * 14;
          ty = d.sy * h + Math.cos(t * 0.7 + d.sx * 9) * 14;
        } else {
          const pr = project(d.plate, d.u, d.v, t);
          tx = pr.x;
          ty = pr.y;
        }
        const k = t < delay ? 0.02 : 0.045;
        d.vx = (d.vx + (tx - d.x) * k) * 0.84;
        d.vy = (d.vy + (ty - d.y) * k) * 0.84;
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 0.01) {
          const dist = Math.sqrt(d2);
          const f = (1 - dist / REPEL_RADIUS) * 3.2;
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        d.x += d.vx;
        d.y += d.vy;
      }
      draw(t, t);
    };
    const step = (now: number) => {
      advance(now);
      raf = requestAnimationFrame(step);
    };

    // Development only: ?stack=<seconds> fast-forwards the intro and freezes it, for screenshots.
    const freeze = process.env.NODE_ENV !== "production" ? Number(new URLSearchParams(location.search).get("stack")) : NaN;
    const frozen = freeze > 0;

    const start = () => {
      if (running || still || frozen) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    readColors();
    layout();
    for (const d of dots) {
      d.x = d.sx * w;
      d.y = d.sy * h;
    }

    const ro = new ResizeObserver(() => {
      layout();
      if (still) drawStill();
      else if (frozen) draw(clock, clock);
    });
    ro.observe(canvas);

    const theme = new MutationObserver(() => {
      readColors();
      if (still) drawStill();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Only animate while the hero is on screen and the tab is visible.
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !document.hidden) start();
      else stop();
    });
    io.observe(canvas);
    const onVisibility = () => (document.hidden || !onScreen ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    if (frozen) {
      for (let i = 0; i < freeze * 60; i++) {
        last = (i * 1000) / 60;
        advance(((i + 1) * 1000) / 60);
      }
    }

    if (still) {
      drawStill();
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      start();
    }

    return () => {
      stop();
      ro.disconnect();
      theme.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
