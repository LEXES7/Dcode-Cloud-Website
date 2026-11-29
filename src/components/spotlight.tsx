"use client";

import { useEffect, useRef } from "react";

/*
 * A stage spotlight. A lamp fixed at the top of the section swivels to follow the
 * pointer and throws a warm pool of light on the "wall"; everything outside the pool
 * falls into shadow, text included. A soft beam and drifting dust make the light visible.
 *
 * - At rest (no pointer, phones), the light sits on `rest` content so it all reads clearly,
 *   with a slow sway. While the pointer moves, the lamp narrows into a tighter follow-spot.
 * - The first time the section comes into view, the lamp flickers on.
 * - Reduced motion: a still, lit stage. No JavaScript: a plain dark section, fully readable.
 * - Children marked [data-stage-front] (the buttons) stay in front of the shadow.
 */
export function Spotlight({ children, className }: { children: React.ReactNode; className?: string }) {
  const stage = useRef<HTMLElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = stage.current!;
    const beamEl = beam.current!;
    const lampEl = lamp.current!;
    const canvas = dust.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const content = el.querySelector<HTMLElement>("[data-stage-rest]") ?? el;
    // Golden dust: glowing on a dark page, a deeper gold on a light one.
    let dark = document.documentElement.dataset.theme === "dark";
    const themeWatch = new MutationObserver(() => (dark = document.documentElement.dataset.theme === "dark"));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let W = 0;
    let H = 0;
    let rRest = 300;
    let rFollow = 220;
    const BEAM_LEN = 1000; // the beam element's own height; scaled to the real distance

    // Where the light is aimed (t) and where it is (c), plus its size.
    const t = { x: 0, y: 0, r: 300 };
    const c = { x: 0, y: 0, r: 300 };
    let rest = { x: 0, y: 0 };
    let hovering = false;
    let raf = 0;
    let visible = false;
    let clock = 0;
    let last = performance.now();

    const measure = () => {
      const s = el.getBoundingClientRect();
      const b = content.getBoundingClientRect();
      W = s.width;
      H = s.height;
      rest = { x: b.left - s.left + b.width / 2, y: b.top - s.top + b.height * 0.46 };
      // At rest the pool covers the whole message; following, it tightens like an iris.
      rRest = Math.min(Math.max(Math.hypot(b.width, b.height) * 0.62, 200), 620);
      rFollow = Math.min(Math.max(W * 0.2, 150), 270);
      const dpr = 1; // dust is soft; full resolution isn't needed
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      beamEl.style.width = `${rRest * 2}px`;
      beamEl.style.marginLeft = `${-rRest}px`;
      beamEl.style.height = `${BEAM_LEN}px`;
      if (!hovering) {
        t.x = rest.x;
        t.y = rest.y;
        t.r = rRest;
      }
    };

    // Dust: slow-drifting specks, only drawn where the beam passes.
    const motes = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.006,
      vy: -0.002 - Math.random() * 0.006,
      s: 0.5 + Math.random() * 1.3,
      tw: Math.random() * Math.PI * 2,
    }));

    const draw = (dt: number) => {
      const sx = W / 2;
      const sy = 0; // the lamp hangs at the top edge
      const dx = c.x - sx;
      const dy = Math.max(1, c.y - sy);
      const a = Math.atan2(dx, dy); // angle from straight down
      const dist = Math.hypot(dx, dy);
      const tilt = Math.abs(Math.sin(a));

      // The pool stretches as the beam hits the wall at more of an angle.
      el.style.setProperty("--sx", `${c.x.toFixed(1)}px`);
      el.style.setProperty("--sy", `${c.y.toFixed(1)}px`);
      el.style.setProperty("--rx", `${(c.r * (1 + 0.28 * tilt)).toFixed(1)}px`);
      el.style.setProperty("--ry", `${(c.r * (0.9 + 0.12 * tilt)).toFixed(1)}px`);

      const k = c.r / rRest;
      beamEl.style.transform = `rotate(${(-a).toFixed(4)}rad) scale(${(k * (1 + 0.28 * tilt)).toFixed(3)}, ${((dist * 1.25) / BEAM_LEN).toFixed(3)})`;
      lampEl.style.transform = `translateX(-50%) rotate(${(-a).toFixed(4)}rad)`;

      // Dust in the cone
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
      const ux = Math.sin(a);
      const uy = Math.cos(a);
      const half = c.r * (1 + 0.28 * tilt);
      for (const m of motes) {
        if (!reduced) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.tw += dt * 1.6;
          if (m.y < -0.02) m.y = 1.02;
          if (m.x < -0.02) m.x = 1.02;
          if (m.x > 1.02) m.x = -0.02;
        }
        const px = m.x * W;
        const py = m.y * H;
        const rx = px - sx;
        const ry = py - sy;
        const along = rx * ux + ry * uy; // distance down the beam
        if (along <= 0 || along > dist * 1.04) continue;
        const across = Math.abs(rx * uy - ry * ux);
        const hw = 6 + (half - 6) * (along / dist);
        if (across > hw) continue;
        const edge = 1 - across / hw;
        const glow = edge * edge * (0.35 + 0.65 * (1 - along / dist)) * (0.65 + 0.35 * Math.sin(m.tw));
        ctx.fillStyle = dark ? `rgba(255,214,140,${(glow * 0.85).toFixed(3)})` : `rgba(214,150,40,${(glow * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, m.s, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      if (!hovering) {
        // A slow, gentle sway around the message.
        t.x = rest.x + Math.sin(clock * 0.45) * 22;
        t.y = rest.y + Math.sin(clock * 0.31 + 1.2) * 12;
        t.r = rRest;
      }
      // A heavy lamp: it eases after the pointer rather than snapping.
      const k = 1 - Math.pow(0.0009, dt);
      c.x += (t.x - c.x) * k;
      c.y += (t.y - c.y) * k;
      c.r += (t.r - c.r) * (1 - Math.pow(0.02, dt));
      draw(dt);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    measure();
    c.x = t.x = rest.x;
    c.y = t.y = rest.y;
    c.r = t.r = rRest;
    el.dataset.stage = "ready";

    if (reduced) {
      draw(0);
      el.dataset.power = "on";
    }

    const ro = new ResizeObserver(() => {
      measure();
      if (reduced) {
        c.x = rest.x;
        c.y = rest.y;
        c.r = rRest;
        draw(0);
      }
    });
    ro.observe(el);

    // The lamp flickers on the first time the stage comes into view.
    let poweredOn = reduced;
    const timers: number[] = [];
    const powerOn = () => {
      poweredOn = true;
      const seq: [number, "on" | "off"][] = [
        [0, "on"],
        [70, "off"],
        [160, "on"],
        [220, "off"],
        [420, "on"],
      ];
      seq.forEach(([ms, p]) => timers.push(window.setTimeout(() => (el.dataset.power = p), ms)));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !poweredOn && e.intersectionRatio > 0.3) powerOn();
        if (visible && !reduced && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.3] },
    );
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      if (reduced || !finePointer) return;
      const s = el.getBoundingClientRect();
      hovering = true;
      t.x = e.clientX - s.left;
      t.y = e.clientY - s.top;
      t.r = rFollow;
    };
    const onLeave = () => {
      hovering = false;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      themeWatch.disconnect();
      timers.forEach(clearTimeout);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={stage} className={`stage relative isolate overflow-hidden ${className ?? ""}`}>
      <div aria-hidden="true" className="stage-pool" />
      {children}
      <div aria-hidden="true" className="stage-dark" />
      <div aria-hidden="true" className="stage-beam-wrap">
        <div ref={beam} className="stage-beam" />
      </div>
      <canvas ref={dust} aria-hidden="true" className="stage-dust" />
      <div ref={lamp} aria-hidden="true" className="stage-lamp" />
    </section>
  );
}
