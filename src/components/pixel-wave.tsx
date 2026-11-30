"use client";

import { useEffect, useRef } from "react";

/*
 * An LED dot-grid voice indicator: braided light strands on a grid of dots.
 * Meant as the face of an assistant (Ask Dcode). Colours follow Graphite & Signal.
 *
 * - `mode` sets the mood; the change between modes is eased, never a jump.
 * - `levelRef` (0 to 1, e.g. microphone loudness) makes "listening" follow a voice.
 * - Reduced motion: draws one still frame per mode instead of animating.
 * - Pauses while off screen or in a hidden tab.
 */

export type WaveMode = "idle" | "listening" | "thinking" | "speaking" | "error";

type RGB = [number, number, number];
type Look = { amp: number; speed: number; colors: RGB[]; bg: RGB };

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const LOOKS: Record<WaveMode, Look> = {
  idle: { amp: 0.32, speed: 0.55, colors: ["#F2F1EE", "#D1CEC7", "#FFEDD5", "#A1A1AA", "#F2F1EE"].map(hex), bg: [0, 0, 0] },
  listening: { amp: 0.3, speed: 1.0, colors: ["#F97316", "#F2F1EE", "#FDBA74", "#FFEDD5", "#C2410C"].map(hex), bg: [0, 0, 0] },
  thinking: { amp: 0.55, speed: 2.4, colors: ["#F97316", "#C2410C", "#FDBA74", "#EA580C", "#FFEDD5"].map(hex), bg: [0, 0, 0] },
  speaking: { amp: 0.72, speed: 1.5, colors: ["#FFFFFF", "#F97316", "#FFEDD5", "#FDBA74", "#F2F1EE"].map(hex), bg: [0, 0, 0] },
  error: { amp: 0.38, speed: 0.8, colors: ["#FECACA", "#EF4444", "#F87171", "#DC2626", "#FCA5A5"].map(hex), bg: [74, 6, 6] },
};

const LABELS: Record<WaveMode, string> = {
  idle: "Assistant is idle",
  listening: "Assistant is listening",
  thinking: "Assistant is thinking",
  speaking: "Assistant is answering",
  error: "Assistant hit a problem",
};

// Each strand: how many waves fit across, where it starts, how fast it moves, how tall it swings.
const STRANDS = [
  { freq: 1.1, phase: 0.0, speed: 1.0, gain: 1.0 },
  { freq: 1.6, phase: 1.9, speed: -0.8, gain: 0.85 },
  { freq: 0.8, phase: 3.4, speed: 1.3, gain: 0.7 },
  { freq: 2.1, phase: 0.7, speed: -1.15, gain: 0.55 },
  { freq: 1.35, phase: 4.6, speed: 0.65, gain: 0.95 },
];

export function PixelWave({
  mode = "idle",
  levelRef,
  cell = 8,
  swing = 1,
  animateOnTouch = true,
  className,
}: {
  mode?: WaveMode;
  levelRef?: React.RefObject<number>;
  /** Distance between dots in CSS pixels. */
  cell?: number;
  /** How far the strands swing; raise it for small sizes so they don't merge into one band. */
  swing?: number;
  /** false: draw one still frame on touch devices instead of animating (saves battery). */
  animateOnTouch?: boolean;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const crisp = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    modeRef.current = mode;
    redraw.current();
  }, [mode]);

  useEffect(() => {
    const box = wrap.current!;
    const c = crisp.current!;
    const g = glow.current!;
    const ctx = c.getContext("2d")!;
    const gctx = g.getContext("2d")!;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (!animateOnTouch && window.matchMedia("(pointer: coarse)").matches);

    // Current (eased) look, moving toward LOOKS[mode] every frame.
    const start = LOOKS[modeRef.current];
    const cur = { amp: start.amp, speed: start.speed, colors: start.colors.map((x) => [...x] as RGB), bg: [...start.bg] as RGB };
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 0;
    let level = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      for (const cv of [c, g]) {
        cv.width = Math.max(1, Math.round(w * dpr));
        cv.height = Math.max(1, Math.round(h * dpr));
      }
    };

    const ease = (k: number) => {
      const target = LOOKS[modeRef.current];
      cur.amp += (target.amp - cur.amp) * k;
      cur.speed += (target.speed - cur.speed) * k;
      for (let i = 0; i < cur.colors.length; i++) for (let j = 0; j < 3; j++) cur.colors[i][j] += (target.colors[i][j] - cur.colors[i][j]) * k;
      for (let j = 0; j < 3; j++) cur.bg[j] += (target.bg[j] - cur.bg[j]) * k;
    };

    const draw = () => {
      const cols = Math.floor(w / cell);
      const rows = Math.floor(h / cell);
      if (cols < 2 || rows < 2) return;
      const ox = (w - cols * cell) / 2 + cell / 2;
      const oy = (h - rows * cell) / 2 + cell / 2;
      const dot = cell * 0.68;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      box.style.backgroundColor = `rgb(${cur.bg[0] | 0},${cur.bg[1] | 0},${cur.bg[2] | 0})`;

      // Voice-driven extra swing while listening; a soft pulse while answering.
      const m = modeRef.current;
      const live = m === "listening" ? level * 1.1 : m === "speaking" ? 0.18 * (Math.sin(t * 5.2) * 0.5 + 0.5) : 0;
      const amp = (cur.amp + live) * swing;
      const thick = 0.9 + amp * 0.6; // in rows

      const ys = new Float32Array(STRANDS.length);
      for (let x = 0; x < cols; x++) {
        const u = x / (cols - 1);
        const env = 0.22 + 0.78 * Math.sin(Math.PI * u); // calmer at the ends, widest in the middle
        const edge = Math.min(1, u / 0.06, (1 - u) / 0.06); // fade the first and last few columns
        for (let s = 0; s < STRANDS.length; s++) {
          const st = STRANDS[s];
          ys[s] = (rows - 1) / 2 + Math.sin(Math.PI * 2 * st.freq * u + st.phase + t * st.speed) * env * amp * st.gain * (rows * 0.42);
        }
        for (let y = 0; y < rows; y++) {
          let r = 0;
          let gg = 0;
          let b = 0;
          let a = 0;
          for (let s = 0; s < STRANDS.length; s++) {
            const d = (y - ys[s]) / thick;
            const k = Math.exp(-d * d);
            if (k < 0.02) continue;
            const col = cur.colors[s];
            r += col[0] * k;
            gg += col[1] * k;
            b += col[2] * k;
            a += k;
          }
          const px = ox + x * cell - dot / 2;
          const py = oy + y * cell - dot / 2;
          if (a > 0.02) {
            const n = Math.max(1, a);
            const alpha = Math.min(1, a) * edge;
            ctx.fillStyle = `rgba(${Math.min(255, r / n) | 0},${Math.min(255, gg / n) | 0},${Math.min(255, b / n) | 0},${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(255,255,255,${(0.045 * edge).toFixed(3)})`; // the unlit LED grid
          }
          ctx.fillRect(px, py, dot, dot);
        }
      }

      // The glow layer is a blurred copy, stacked underneath with CSS (works in every browser).
      gctx.clearRect(0, 0, g.width, g.height);
      gctx.drawImage(c, 0, 0);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = levelRef?.current ?? 0;
      level += (target - level) * 0.25;
      ease(1 - Math.pow(0.02, dt)); // about one second to settle into a new mode
      t += dt * cur.speed;
      draw();
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const still = () => {
      ease(1);
      t = 1.3;
      draw();
    };

    resize();
    if (reduced) {
      still();
      redraw.current = still;
    } else {
      raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) still();
    });
    ro.observe(box);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduced && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(box);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      redraw.current = () => {};
    };
  }, [cell, swing, animateOnTouch, levelRef]);

  return (
    <div ref={wrap} role="img" aria-label={LABELS[mode]} className={`relative overflow-hidden ${className ?? ""}`}>
      <canvas ref={glow} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-90 [filter:blur(10px)_brightness(1.5)]" />
      <canvas ref={crisp} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    </div>
  );
}
