"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import { money } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { payrollStory } from "@/lib/home";

/*
 * One Payflow run in five scenes, shown one at a time. It plays on its own
 * while on screen (each step's progress bar drives the next step), pauses on
 * hover or with the button, and any step can be picked by hand. With reduced
 * motion nothing advances by itself.
 * Figures: EPF 8% / 12%, ETF 3%, APIT Table 1 (2,100), stamp duty 25.
 */

const STEP_MS = 4600;
const STEPS = payrollStory.steps;
const RUN_STATES = ["Draft", "Calculating", "Review", "Approval", "Approved", "Finalized", "Paid"];
// How far along the seven run states each scene is.
const STATE_AT = [0, 2, 4, 5, 6];

function Check({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="7" fill="#DEF7EC" />
      <path
        d="M4.2 7.2l1.9 1.9 3.8-4.3"
        fill="none"
        stroke="#0E9F6E"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Hover effects only for a real mouse, and only when motion is welcome. */
const canHover = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

function SceneLoad() {
  const grid = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  // Dots swell as the pointer passes, like a dock.
  const onMove = (e: React.PointerEvent) => {
    if (!canHover() || !grid.current) return;
    for (const li of Array.from(grid.current.children) as HTMLElement[]) {
      const dot = li.firstElementChild as HTMLElement | null;
      if (!dot) continue;
      const r = li.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      dot.style.transform = `scale(${1 + 0.55 * Math.max(0, 1 - d / 90)})`;
    }
  };
  const onLeave = () => {
    setHover(null);
    if (!grid.current) return;
    for (const li of Array.from(grid.current.children) as HTMLElement[]) {
      const dot = li.firstElementChild as HTMLElement | null;
      if (dot) dot.style.transform = "";
    }
  };

  return (
    <div className="grid h-full items-center gap-8 md:grid-cols-[auto_1fr]">
      <div data-anim>
        <p className="text-[5.5rem] font-semibold leading-none tracking-[-0.05em] text-ink">
          <span data-count="42">42</span>
        </p>
        <p className="mt-2 text-[1rem] text-body">employees on this run</p>
        <p className="mono mt-4 text-[0.72rem] uppercase tracking-[0.12em] text-muted">Monthly · Asia/Colombo</p>
      </div>
      <ul ref={grid} onPointerMove={onMove} onPointerLeave={onLeave} className="grid grid-cols-7 gap-2.5" aria-hidden="true">
        {Array.from({ length: 42 }, (_, i) => (
          <li key={i} data-dot className="relative aspect-square" onPointerEnter={() => canHover() && setHover(i)}>
            <span
              className={`block h-full w-full rounded-full transition-[transform,background-color] duration-150 ease-out ${
                i === 41 ? "bg-signal" : hover === i ? "bg-signal-bright" : "bg-graphite-900 dark:bg-graphite-200"
              }`}
            />
            {hover === i && (
              <span className="mono pointer-events-none absolute bottom-[calc(100%+14px)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[0.68rem] text-paper">
                {i === 41 ? "EMP-0042 · N. Perera" : `EMP-${String(i + 1).padStart(4, "0")}`}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const SLIP: [string, number, string][] = [
  ["Basic salary", 185000, "From the employee's pay components for November"],
  ["EPF employee · 8%", -14800, "8% of 185,000.00. The employer adds 12% on top"],
  ["APIT · Table 1", -2100, "(185,000 − 150,000 relief) × 6%, from the IRD monthly table"],
  ["Stamp duty", -25, "LKR 25 on payslips above the threshold"],
];

function SceneCalculate() {
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="flex items-baseline justify-between gap-3" data-anim>
        <div>
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Payslip · EMP-0042</p>
          <p className="mt-1 text-[1.1rem] font-semibold text-ink">N. Perera · Accountant</p>
        </div>
        <p className="mono text-[0.7rem] text-muted">1 of 42</p>
      </div>
      <dl className="mt-5 text-[1rem]">
        {SLIP.map(([label, amount, how]) => (
          <div
            key={label}
            data-anim
            tabIndex={0}
            className="group -mx-3 border-b border-line px-3 py-3 outline-none transition-colors duration-200 hover:bg-paper-2 focus-visible:bg-paper-2 [&:first-child]:rounded-t-xl"
          >
            <div className="flex justify-between gap-4">
              <dt className="text-body group-hover:text-ink group-focus-visible:text-ink">{label}</dt>
              <dd className={`mono ${amount < 0 ? "text-signal" : "text-ink"}`}>{money(amount)}</dd>
            </div>
            <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out-strong group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none">
              <span className="overflow-hidden">
                <span className="mono block pt-1.5 text-[0.75rem] text-muted">{how}</span>
              </span>
            </div>
          </div>
        ))}
      </dl>
      <div data-anim className="mt-5 flex items-baseline justify-between gap-4">
        <span className="font-semibold text-ink">Net pay</span>
        <span className="mono text-[2rem] font-medium tracking-tight text-ink">
          <span className="text-[0.9rem] text-muted">LKR </span>
          <span data-net>{money(168075)}</span>
        </span>
      </div>
      <p data-anim className="mt-4 rounded-xl bg-paper-2 px-4 py-3 text-[0.88rem] text-body">
        Employer pays on top: EPF 12% <span className="mono text-ink">{money(22200)}</span> · ETF 3%{" "}
        <span className="mono text-ink">{money(5550)}</span>
      </p>
    </div>
  );
}

function Person({ role, name, title, done }: { role: string; name: string; title: string; done?: boolean }) {
  return (
    <div className={`relative rounded-2xl border p-5 ${done ? "border-ink bg-card" : "border-line bg-paper-2"}`}>
      <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">{role}</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-graphite-900 text-[0.85rem] font-semibold text-white dark:bg-graphite-200 dark:text-graphite-950">
          {name
            .split(" ")
            .map((p) => p[0])
            .join("")}
        </span>
        <div>
          <p className="font-semibold text-ink">{name}</p>
          <p className="text-[0.85rem] text-muted">{title}</p>
        </div>
      </div>
      {done && (
        <span data-stamp className="absolute -right-3 -top-3">
          <Check size={34} />
        </span>
      )}
    </div>
  );
}

function SceneApprove() {
  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-5">
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <div data-anim>
          <Person role="Prepared by" name="R. Fernando" title="Payroll officer" />
        </div>
        <svg data-anim className="mx-auto rotate-90 sm:rotate-0" width="40" height="12" viewBox="0 0 40 12" aria-hidden="true">
          <path d="M0 6h34" stroke="currentColor" strokeWidth="1.5" className="text-line-2" />
          <path d="M30 1l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ink" />
        </svg>
        <div data-anim>
          <Person role="Approved by" name="K. Silva" title="Finance manager" done />
        </div>
      </div>
      <p data-anim className="rounded-xl bg-paper-2 px-4 py-3 text-center text-[0.9rem] text-body">
        R. Fernando can&apos;t approve their own run. The server checks it, not the screen.
      </p>
    </div>
  );
}

function SceneLock() {
  return (
    <div className="mx-auto grid w-full max-w-[520px] justify-items-center gap-6 text-center">
      <svg data-anim width="88" height="96" viewBox="0 0 88 96" aria-hidden="true">
        <path
          data-shackle
          d="M24 44V30a20 20 0 0 1 40 0v14"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-ink"
        />
        <rect x="10" y="42" width="68" height="50" rx="12" className="fill-signal" />
        <circle cx="44" cy="63" r="6" fill="#fff" />
        <path d="M44 66v10" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <div data-anim>
        <p className="text-[1.6rem] font-semibold tracking-tight text-ink">42 payslips locked</p>
        <p className="mono mt-2 text-[0.75rem] uppercase tracking-[0.12em] text-muted">RUN-2026-11 · Finalized</p>
      </div>
      <p data-anim className="rounded-xl bg-paper-2 px-4 py-3 text-[0.9rem] text-body">
        Spotted a mistake? It goes into RUN-2026-12 as an adjustment, with the reason recorded.
      </p>
    </div>
  );
}

function ScenePay() {
  return (
    <div className="mx-auto grid w-full max-w-[600px] gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div
          data-anim
          className="rounded-2xl border border-line bg-card p-5 transition-transform duration-300 ease-out-strong hover:-translate-y-1 motion-reduce:transition-none"
        >
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Bank file · SLIPS</p>
          <p className="mt-2 text-[1.35rem] font-semibold tracking-tight text-ink">42 transfers</p>
        </div>
        <div
          data-anim
          className="rounded-2xl border border-line bg-card p-5 transition-transform duration-300 ease-out-strong hover:-translate-y-1 motion-reduce:transition-none"
        >
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Email</p>
          <p className="mt-2 text-[1.35rem] font-semibold tracking-tight text-ink">42 payslips sent</p>
        </div>
      </div>
      <div
        data-anim
        className="rounded-2xl border border-ink bg-card p-5 transition-transform duration-300 ease-out-strong hover:-translate-y-1 motion-reduce:transition-none"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Zoho Books · Journal · RUN-2026-11</p>
          <span data-balanced className="chip chip-live px-2">
            <Check /> Balanced
          </span>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <p>
            <span className="mono block text-[0.65rem] uppercase tracking-[0.12em] text-muted">Total Dr</span>
            <span className="mono text-[1.4rem] text-ink">{money(212750)}</span>
          </p>
          <span className="pb-1 text-[1.4rem] text-faint">=</span>
          <p className="text-right">
            <span className="mono block text-[0.65rem] uppercase tracking-[0.12em] text-muted">Total Cr</span>
            <span className="mono text-[1.4rem] text-ink">{money(212750)}</span>
          </p>
        </div>
      </div>
      <ul data-anim className="flex flex-wrap gap-2 pt-1">
        {["EPF C-Form", "ETF return", "APIT schedule", "T-10 certificates"].map((r) => (
          <li
            key={r}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[0.8rem] font-semibold text-ink"
          >
            <Check size={12} /> {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

const SCENES = [SceneLoad, SceneCalculate, SceneApprove, SceneLock, ScenePay];

export function PayrollStory() {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const playing = onScreen && !userPaused && !hovered;
  const Scene = SCENES[active];

  // Development only: ?story=<0-4> opens on a given scene, for screenshots.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const n = Number(new URLSearchParams(location.search).get("story"));
    if (n > 0 && n < STEPS.length) queueMicrotask(() => setActive(n));
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Each scene's entrance. Runs again whenever the step changes.
  useGSAP(
    () => {
      const el = stage.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: "dc-out" } });
        tl.from(q("[data-anim]"), { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.12, clearProps: "transform" });
        if (q("[data-dot]").length) {
          tl.from(
            q("[data-dot]"),
            { scale: 0, duration: 0.35, stagger: { each: 0.025, from: "start" }, ease: "back.out(2)" },
            0.1,
          );
          const n = { v: 0 };
          const out = q("[data-count]")[0];
          tl.to(
            n,
            { v: 42, duration: 1.2, ease: "power2.out", onUpdate: () => out && (out.textContent = String(Math.round(n.v))) },
            0.1,
          );
        }
        const net = q("[data-net]")[0];
        if (net) {
          const n = { v: 0 };
          tl.to(n, { v: 168075, duration: 1.1, ease: "power2.out", onUpdate: () => (net.textContent = money(n.v)) }, 0.55);
        }
        if (q("[data-stamp]").length)
          tl.from(q("[data-stamp]"), { scale: 0, rotate: -30, duration: 0.5, ease: "back.out(2.4)" }, 0.6);
        if (q("[data-shackle]").length) tl.from(q("[data-shackle]"), { y: -12, duration: 0.45, ease: "back.out(3)" }, 0.45);
        if (q("[data-balanced]").length)
          tl.from(q("[data-balanced]"), { scale: 0.6, autoAlpha: 0, duration: 0.45, ease: "back.out(2)" }, 0.6);
      });
      return () => mm.revert();
    },
    { scope: stage, dependencies: [active] },
  );

  const next = () => setActive((a) => (a + 1) % STEPS.length);

  // The card leans a little towards the pointer and a soft light follows it.
  const card = useRef<HTMLDivElement>(null);
  const onCardMove = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || !canHover()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1400px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onCardLeave = () => {
    if (card.current) card.current.style.transform = "";
  };

  return (
    <section
      ref={root}
      className="py-24 md:py-32"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Phones: heading, scene, steps. Desktop: heading and steps on the left, the scene on the right. */}
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0">
        <div className="lg:col-span-5">
          <Reveal>
            <p data-reveal className="eyebrow">
              {payrollStory.eyebrow}
            </p>
            <h2 data-split className="h-section mt-6">
              {payrollStory.title}
            </h2>
          </Reveal>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <div
            ref={card}
            onPointerMove={onCardMove}
            onPointerLeave={onCardLeave}
            className="spot-host flex h-full flex-col rounded-[28px] border border-line bg-paper-2 p-2 transition-transform duration-300 ease-out will-change-transform md:p-3"
          >
            <div className="spot flex flex-1 flex-col rounded-[22px] border border-line p-6 md:p-9">
              {/* Run header: the seven states, filled up to this scene. */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">RUN-2026-11 · Monthly</p>
                  <p className="mt-1 font-semibold text-ink">November 2026 payroll</p>
                </div>
                <span className={`chip chip-dot ${active === STEPS.length - 1 ? "chip-live" : ""}`}>{STEPS[active].status}</span>
              </div>
              <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={`Run status: ${STEPS[active].status}`}>
                {RUN_STATES.map((st, i) => (
                  <li
                    key={st}
                    title={st}
                    className={`h-1.5 rounded-full transition-colors duration-500 motion-reduce:transition-none ${i <= STATE_AT[active] ? "bg-signal" : "bg-line"}`}
                  />
                ))}
              </ol>

              <div ref={stage} className="flex min-h-[360px] flex-1 items-center py-8 md:min-h-[400px]">
                <div key={active} className="w-full">
                  <Scene />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Example data</p>
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  className="mono inline-flex items-center gap-2 rounded-full border border-line-2 px-3 py-1.5 text-[0.7rem] uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink motion-reduce:hidden"
                >
                  {userPaused ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M2 1l7 4-7 4z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" />
                    </svg>
                  )}
                  {userPaused ? "Play" : "Pause"}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <ol className="border-t border-line lg:mt-10">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={on ? "step" : undefined}
                    className="group grid w-full grid-cols-[2.5rem_1fr] gap-2 py-4 text-left"
                  >
                    <span className={`mono pt-1 text-[0.75rem] ${on ? "text-signal" : "text-muted"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span
                        className={`block text-[1.15rem] font-semibold transition-colors motion-reduce:transition-none ${on ? "text-ink" : "text-muted group-hover:text-ink"}`}
                      >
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
                  <div className="h-[2px] bg-transparent">
                    {on && (
                      <div
                        key={`${active}`}
                        className="step-fill h-full bg-signal"
                        style={{
                          animation: `dc-fill ${STEP_MS}ms linear forwards`,
                          animationPlayState: playing ? "running" : "paused",
                        }}
                        onAnimationEnd={next}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
