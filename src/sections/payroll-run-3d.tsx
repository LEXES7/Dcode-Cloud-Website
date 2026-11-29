"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import { scrollToY } from "@/components/smooth-scroll";
import { ScrollTrigger } from "@/lib/gsap";
import { payrollStory } from "@/lib/home";

/*
 * One Payflow run, told by scrolling. The section pins while the run moves from
 * Draft to Paid; a 3D object on a dark stage shows what each step does, and the
 * real figures sit on top as text (readable, translatable, and still there
 * without WebGL).
 *
 * - Scroll position drives everything; the step list can also jump to a step.
 * - three.js loads only when the section gets close, so the homepage stays fast.
 * - Phones skip the bloom pass; reduced motion skips spins and easing.
 * - Figures: EPF 8% / 12%, ETF 3%, APIT Table 1 (2,100), stamp duty 25. Example data.
 */

const STEPS = payrollStory.steps;
const N = STEPS.length;
const RUN_STATES = ["Draft", "Calculating", "Review", "Approval", "Approved", "Finalized", "Paid"];
const STATE_AT = [0, 2, 4, 5, 6]; // how far along the seven run states each step is

// Scroll progress (0..1) ↔ position among the steps (p = 0 is step 1, p = N-1 is step 5).
const START = -0.3;
const SPAN = N - 1 + 0.6;
const toP = (progress: number) => START + progress * SPAN;
const toProgress = (p: number) => (p - START) / SPAN;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function PayrollRun3D() {
  const section = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const target = useRef(START); // where the scroll says we are; the 3D eases toward it
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);

  // Scroll → active step and each step's progress line. Works with or without 3D.
  useEffect(() => {
    const sec = section.current!;
    let shown = -1;
    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = toP(self.progress);
        target.current = p;
        const idx = clamp(Math.round(p), 0, N - 1);
        fills.current.forEach((el, i) => {
          if (el) el.style.transform = `scaleX(${i < idx ? 1 : i > idx ? 0 : clamp(p - i + 0.5)})`;
        });
        if (idx !== shown) {
          shown = idx;
          setActive(idx);
        }
      },
    });
    return () => st.kill();
  }, []);

  const jump = (i: number) => {
    const sec = section.current;
    if (!sec) return;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    const y = top + toProgress(i + 0.05) * (sec.offsetHeight - window.innerHeight);
    scrollToY(y);
  };

  // The 3D stage, loaded once the section is near.
  useEffect(() => {
    const sec = section.current!;
    let disposed = false;
    let cleanup = () => {};
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        // Wait for a quiet moment so loading never stutters the hero or the scroll.
        const go = () => start().catch(() => setFailed(true));
        if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 2500 });
        else setTimeout(go, 400);
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(sec);

    async function start() {
      const THREE = await import("three");
      const [{ RoomEnvironment }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("three/examples/jsm/postprocessing/EffectComposer.js"),
        import("three/examples/jsm/postprocessing/RenderPass.js"),
        import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
        import("three/examples/jsm/postprocessing/OutputPass.js"),
      ]);
      if (disposed) return;

      const el = holder.current!;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.matchMedia("(max-width: 767px)").matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      // Checking every shader for errors forces the browser to finish compiling on the spot,
      // which stalls scrolling. Only worth it while developing.
      renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.setClearColor(0x0a0b0d, 1);
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;
      scene.add(new THREE.AmbientLight(0xffffff, 0.15));
      const key = new THREE.DirectionalLight(0xffedd5, 0.5);
      key.position.set(3, 4, 5);
      scene.add(key);
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0.3, 9);

      const trash: { dispose: () => void }[] = [env, pmrem];
      const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

      const ORANGE = new THREE.Color(0xf97316);
      const WARM = new THREE.Color(0xffedd5);
      const DIM = new THREE.Color(0x8e8e96);
      const glass = keep(
        new THREE.MeshPhysicalMaterial({
          color: 0x1a1c20,
          metalness: 0.05,
          roughness: 0.1,
          transmission: 0.85,
          thickness: 0.6,
          ior: 1.4,
          clearcoat: 0.35,
          clearcoatRoughness: 0.08,
          envMapIntensity: 0.32,
        }),
      );
      type Line = InstanceType<typeof THREE.LineBasicMaterial>;
      type Glow = InstanceType<typeof THREE.MeshStandardMaterial>;
      const edgeMat = () => keep(new THREE.LineBasicMaterial({ color: DIM.clone() }));
      const glowMat = (intensity: number, color = ORANGE) =>
        keep(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color.clone(), emissiveIntensity: intensity }));
      // Outlines are computed once per shape and shared (42 tiles share one).
      const outlines = new Map<string, InstanceType<typeof THREE.EdgesGeometry>>();
      const edges = (geo: ConstructorParameters<typeof THREE.EdgesGeometry>[0], mat: Line) => {
        let e = outlines.get(geo!.uuid);
        if (!e) outlines.set(geo!.uuid, (e = keep(new THREE.EdgesGeometry(geo, 20))));
        return new THREE.LineSegments(e, mat);
      };
      const heat = (mat: Line, k: number) => mat.color.copy(DIM).lerp(ORANGE, k).multiplyScalar(1 + k * 1.2);
      const box = (w: number, h: number, d: number) => keep(new THREE.BoxGeometry(w, h, d));

      type Stage = { group: InstanceType<typeof THREE.Group>; update: (local: number, time: number) => void };

      /* 01 Load: 42 employee tiles fly in and settle into a grid. EMP-0042 is orange. */
      const load = (): Stage => {
        const group = new THREE.Group();
        const tile = box(0.27, 0.27, 0.06);
        const em = edgeMat();
        let seed = 7;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
        const tiles = Array.from({ length: 42 }, (_, i) => {
          const col = i % 7;
          const row = Math.floor(i / 7);
          const g = new THREE.Group();
          const last = i === 41;
          g.add(new THREE.Mesh(tile, last ? glowMat(1.3) : glass), edges(tile, em));
          group.add(g);
          return {
            g,
            to: [(col - 3) * 0.36, (2.5 - row) * 0.36, 0],
            from: [rnd() * 3.2, rnd() * 2.4, 1.5 + rnd() * 1.5],
            spin: [rnd() * 3, rnd() * 3, rnd() * 3],
          };
        });
        return {
          group,
          update: (local) => {
            tiles.forEach((t, i) => {
              const k = smooth(-0.4 + i * 0.004, -0.12 + i * 0.004, local);
              t.g.position.set(lerp(t.from[0], t.to[0], k), lerp(t.from[1], t.to[1], k), lerp(t.from[2], t.to[2], k));
              t.g.rotation.set(t.spin[0] * (1 - k), t.spin[1] * (1 - k), t.spin[2] * (1 - k));
            });
            heat(em, smooth(0.0, 0.25, local) * 0.5);
          },
        };
      };

      /* 02 Calculate: a payslip. The deductions slide off in orange and net pay lights up. */
      const calculate = (): Stage => {
        const group = new THREE.Group();
        const slab = box(2.5, 2.1, 0.08);
        const em = edgeMat();
        group.add(new THREE.Mesh(slab, glass), edges(slab, em));
        const row = (w: number, y: number, mat: Glow) => {
          const m = new THREE.Mesh(box(w, 0.14, 0.12), mat);
          m.position.set(-1.05 + w / 2, y, 0.1);
          group.add(m);
          return m;
        };
        const basic = row(1.85, 0.7, glowMat(0.55, WARM));
        const cuts = [row(1.2, 0.35, glowMat(1.1)), row(0.75, 0.05, glowMat(1.1)), row(0.35, -0.25, glowMat(1.1))];
        const netMat = glowMat(0, WARM);
        const net = row(1.6, -0.7, netMat);
        net.scale.x = 0.001;
        const base = cuts.map((c) => c.position.x);
        return {
          group,
          update: (local) => {
            cuts.forEach((c, i) => {
              const k = smooth(-0.32 + i * 0.06, -0.12 + i * 0.06, local);
              c.position.x = base[i] + k * 2.1;
              c.position.z = 0.1 + k * 0.6;
              c.scale.setScalar(1 - k * 0.35);
            });
            const n = smooth(-0.08, 0.08, local);
            net.scale.x = 0.001 + n;
            net.position.x = -1.05 + (1.6 * net.scale.x) / 2;
            netMat.emissiveIntensity = n * 1.6;
            basic.scale.y = 1;
            heat(em, n * 0.6);
          },
        };
      };

      /* 03 Approve: the run travels from the preparer to a different approver, who lights up. */
      const approve = (): Stage => {
        const group = new THREE.Group();
        const block = box(1.0, 1.0, 1.0);
        const leftEm = edgeMat();
        const rightEm = edgeMat();
        const left = new THREE.Group();
        left.add(new THREE.Mesh(block, glass), edges(block, leftEm));
        left.position.set(-1.35, -0.45, 0);
        const right = new THREE.Group();
        right.add(new THREE.Mesh(block, glass), edges(block, rightEm));
        right.position.set(1.35, -0.45, 0);
        const haloMat = glowMat(0);
        const halo = new THREE.Mesh(keep(new THREE.TorusGeometry(0.62, 0.03, 12, 100)), haloMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(1.35, 0.35, 0);
        const run = new THREE.Mesh(box(0.8, 0.07, 0.56), glowMat(0.6, WARM));
        group.add(left, right, halo, run);
        return {
          group,
          update: (local, time) => {
            const k = smooth(-0.32, -0.05, local);
            run.position.set(lerp(-1.35, 1.35, k), 0.2 + Math.sin(k * Math.PI) * 0.9, 0);
            run.rotation.y = k * Math.PI;
            const ok = smooth(-0.06, 0.06, local);
            heat(rightEm, ok);
            heat(leftEm, 0);
            haloMat.emissiveIntensity = ok * 1.3;
            halo.scale.setScalar(0.001 + ok);
            halo.rotation.z = time * 0.8;
          },
        };
      };

      /* 04 Lock: the payslips stack, press together and a ring locks around them. */
      const lock = (): Stage => {
        const group = new THREE.Group();
        const slab = box(2.2, 0.1, 1.5);
        const em = edgeMat();
        const slabs = Array.from({ length: 6 }, () => {
          const g = new THREE.Group();
          g.add(new THREE.Mesh(slab, glass), edges(slab, em));
          group.add(g);
          return g;
        });
        const ringMat = glowMat(0);
        const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(1.65, 0.035, 12, 140)), ringMat);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        return {
          group,
          update: (local, time) => {
            const k = smooth(-0.3, 0.1, local);
            const gap = lerp(0.42, 0.14, k);
            slabs.forEach((s, i) => {
              s.position.y = (i - 2.5) * gap;
              s.rotation.y = (1 - k) * (i - 2.5) * 0.14;
            });
            ring.scale.setScalar(0.001 + k);
            ring.rotation.z = time * 0.6;
            ringMat.emissiveIntensity = k * 1.6;
            heat(em, k);
          },
        };
      };

      /* 05 Pay and post: payslips fly out, and two equal columns (Dr, Cr) rise and balance. */
      const pay = (): Stage => {
        const group = new THREE.Group();
        const col = box(0.6, 1, 0.6);
        const drEm = edgeMat();
        const crEm = edgeMat();
        const dr = new THREE.Group();
        dr.add(new THREE.Mesh(col, glass), edges(col, drEm));
        dr.position.x = -0.55;
        const cr = new THREE.Group();
        cr.add(new THREE.Mesh(col, glass), edges(col, crEm));
        cr.position.x = 0.55;
        const beamMat = glowMat(0, WARM);
        const beam = new THREE.Mesh(box(1.9, 0.05, 0.05), beamMat);
        const sheet = box(0.34, 0.22, 0.02);
        const sheetMat = glowMat(0.9, WARM);
        const sheets = Array.from({ length: 10 }, (_, i) => {
          const m = new THREE.Mesh(sheet, sheetMat);
          const a = (i / 10) * Math.PI * 2;
          group.add(m);
          return { m, dir: [Math.cos(a) * 2.6, Math.sin(a) * 1.7 + 0.4, 1.2 + (i % 3) * 0.3] };
        });
        group.add(dr, cr, beam);
        return {
          group,
          update: (local) => {
            const out = smooth(-0.4, -0.12, local);
            sheets.forEach((s, i) => {
              s.m.position.set(s.dir[0] * out, s.dir[1] * out, s.dir[2] * out);
              s.m.rotation.set(out * 2 + i, out * 3, 0);
              s.m.scale.setScalar(Math.max(0.001, 1 - out * 0.6) * (out > 0.98 ? 0.001 : 1));
            });
            const rise = smooth(-0.3, -0.08, local);
            const hDr = 0.2 + rise * 1.7;
            const hCr = 0.2 + smooth(-0.22, 0.0, local) * 1.7; // Cr catches up, then they match
            dr.scale.y = hDr;
            dr.position.y = -1.0 + hDr / 2;
            cr.scale.y = hCr;
            cr.position.y = -1.0 + hCr / 2;
            beam.position.y = -1.0 + Math.max(hDr, hCr) + 0.08;
            beam.rotation.z = Math.atan2(hCr - hDr, 1.1) * 0.9;
            const balanced = smooth(0.0, 0.08, local);
            beamMat.emissiveIntensity = 0.3 + balanced * 1.5;
            heat(drEm, balanced);
            heat(crEm, balanced);
          },
        };
      };

      // Build one step at a time, letting the browser breathe in between.
      const breathe = () => new Promise((r) => setTimeout(r, 0));
      const stages: Stage[] = [];
      for (const build of [load, calculate, approve, lock, pay]) {
        stages.push(build());
        await breathe();
        if (disposed) return;
      }
      const root = new THREE.Group();
      stages.forEach((s) => root.add(s.group));
      scene.add(root);

      let composer: InstanceType<typeof EffectComposer> | null = null;
      if (!small) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.4, 0.85));
        composer.addPass(new OutputPass());
        // The glow pipeline converts the clear colour twice (it renders ~4x too light), so the
        // background is painted in the scene instead. Tone mapping darkens it to graphite #0a0b0d.
        scene.background = new THREE.Color(0x1c1d20);
      }

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        composer?.setSize(w, h);
        camera.aspect = w / h;
        // Fit about 4.6 units of width and 4 of height, whichever is tighter.
        const fitH = 4.0 / 2 / Math.tan((camera.fov * Math.PI) / 360);
        const fitW = 4.6 / 2 / Math.tan((camera.fov * Math.PI) / 360) / camera.aspect;
        camera.position.z = Math.max(fitH, fitW) + 1.2;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // Compile every material's shaders off the main thread before the first frame,
      // instead of all at once on it (which shows up as a stall while scrolling).
      stages.forEach((st) => (st.group.visible = true));
      await renderer.compileAsync(scene, camera);
      if (disposed) {
        trash.forEach((t) => t.dispose());
        renderer.dispose();
        return;
      }

      let p = target.current;
      let raf = 0;
      let running = false;
      let last = performance.now();
      let time = 0;
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += reduced ? 0 : dt;
        p = reduced ? target.current : lerp(p, target.current, 1 - Math.pow(0.0015, dt));
        stages.forEach((s, i) => {
          const d = p - i;
          const w = clamp(1 - (Math.abs(d) - 0.25) / 0.3);
          const scale = w * w * (3 - 2 * w);
          s.group.visible = scale > 0.002;
          if (!s.group.visible) return;
          s.group.scale.setScalar(scale * 0.9);
          s.group.rotation.set(0.12 + (reduced ? 0 : d * 0.5), (reduced ? 0 : Math.sin(time * 0.35) * 0.3 + d * 1.6), 0);
          s.update(clamp(d, -0.5, 0.5), time);
        });
        if (composer) composer.render();
        else renderer.render(scene, camera);
        raf = running ? requestAnimationFrame(loop) : 0;
      };

      const io = new IntersectionObserver(([e]) => {
        running = e.isIntersecting;
        if (running && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      });
      io.observe(el);

      cleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        composer?.dispose();
        trash.forEach((t) => t.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  const step = STEPS[active];

  return (
    <section ref={section} className="relative" style={{ height: `${N * 85 + 100}svh` }} aria-label={payrollStory.title}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden py-6">
        <div className="container-x grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-x-16">
          {/* Heading and steps */}
          <div className="contents lg:block lg:col-span-5">
            <Reveal className="order-1">
              <p data-reveal className="eyebrow">
                {payrollStory.eyebrow}
              </p>
              <h2 data-split className="h-section mt-4 lg:mt-6">
                {payrollStory.title}
              </h2>
            </Reveal>

            {/* Desktop: the full step list. */}
            <ol className="order-3 mt-10 hidden border-t border-line lg:block">
              {STEPS.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.id} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      aria-current={on ? "step" : undefined}
                      className="group grid w-full grid-cols-[2.5rem_1fr] gap-2 py-4 text-left"
                    >
                      <span className={`mono pt-1 text-[0.75rem] ${on ? "text-signal" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className={`block text-[1.15rem] font-semibold transition-colors ${on ? "text-ink" : "text-muted group-hover:text-ink"}`}>
                          {s.title}
                        </span>
                        <span
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-strong motion-reduce:transition-none ${
                            on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <span className="overflow-hidden">
                            <span className="block pt-2 text-[0.98rem] leading-relaxed text-body">{s.body}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                    <span className="block h-[2px] overflow-hidden">
                      <span ref={(n) => void (fills.current[i] = n)} className="block h-full origin-left scale-x-0 bg-signal" />
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* The stage */}
          <div className="order-2 lg:col-span-7">
            <div className="relative h-[min(52svh,460px)] overflow-hidden rounded-[28px] border border-graphite-800 bg-graphite-950 lg:h-[min(72svh,640px)]">
              <div ref={holder} className="absolute inset-0" aria-hidden="true" />

              {/* Run header */}
              <div className="absolute inset-x-0 top-0 p-5 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-graphite-400">RUN-2026-11 · Monthly · Example data</p>
                    <p className="mt-1 font-semibold text-white">November 2026 payroll</p>
                  </div>
                  <span
                    className={`mono inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.72rem] uppercase tracking-[0.08em] ${
                      active === N - 1 ? "border-emerald-500/50 text-emerald-300" : "border-graphite-700 text-graphite-200"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-[1.5px] bg-current" />
                    {step.status}
                  </span>
                </div>
                <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={`Run status: ${step.status}`}>
                  {RUN_STATES.map((st, i) => (
                    <li
                      key={st}
                      title={st}
                      className={`h-1.5 rounded-full transition-colors duration-500 motion-reduce:transition-none ${i <= STATE_AT[active] ? "bg-signal-bright" : "bg-graphite-800"}`}
                    />
                  ))}
                </ol>
              </div>

              {/* This step's figure */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-graphite-950 via-graphite-950/85 to-transparent p-5 pt-12 md:p-7 md:pt-16">
                <div key={active} aria-live="polite" className="motion-safe:animate-[dc-fade-up_.5s_ease-out]">
                  <p className="mono text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium tracking-tight text-white">{step.figure.value}</p>
                  <p className="mt-1 text-[0.95rem] text-graphite-200">{step.figure.label}</p>
                </div>
              </div>
              {failed && <span className="sr-only">3D view unavailable</span>}
            </div>
          </div>

          {/* Phones: just the current step under the stage. */}
          <div className="order-3 lg:hidden">
            <p className="mono text-[0.75rem] text-signal">
              {String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")} · {step.title}
            </p>
            <p key={active} className="mt-2 text-[0.98rem] leading-relaxed text-body motion-safe:animate-[dc-fade-up_.5s_ease-out]">
              {step.body}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
