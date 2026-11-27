"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import { TraceArrow } from "@/components/trace-arrow";
import { useCases } from "@/lib/home";

export function BeforeAfter() {
  const [active, setActive] = useState(useCases[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = useCases.find((u) => u.id === active) ?? useCases[0];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + useCases.length) % useCases.length;
    setActive(useCases[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section className="py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <p data-reveal className="eyebrow">
            What changes
          </p>
          <h2 data-split className="h-section mt-6">
            From spreadsheets to a system.
          </h2>
        </Reveal>

        <div role="tablist" aria-label="Business areas" className="mt-12 flex flex-wrap gap-2">
          {useCases.map((u, i) => {
            const on = u.id === active;
            return (
              <button
                key={u.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`tab-${u.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`panel-${u.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(u.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`h-11 rounded-full border px-5 text-[0.95rem] font-semibold transition-colors duration-200 ${
                  on ? "border-ink bg-ink text-paper" : "border-line-2 bg-card text-ink hover:border-ink"
                }`}
              >
                {u.label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${current.id}`}
          className="mt-6 grid gap-4 lg:grid-cols-2"
        >
          <div className="rounded-[22px] bg-paper-2 p-8 md:p-10">
            <p className="mono text-[0.75rem] uppercase tracking-[0.12em] text-muted">Before</p>
            <ul className="mt-6 space-y-4">
              {current.before.map((b) => (
                <li key={b} className="flex gap-4 text-[1.1rem] leading-snug text-body">
                  <span aria-hidden className="mt-0.5 text-faint">
                    ×
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col rounded-[22px] border border-ink bg-card p-8 md:p-10">
            <p className="mono text-[0.75rem] uppercase tracking-[0.12em] text-signal">
              With Dcode · {current.status === "live" ? "Live today" : "In development"}
            </p>
            <ul className="mt-6 space-y-4">
              {current.after.map((a) => (
                <li key={a} className="flex gap-4 text-[1.1rem] leading-snug text-ink">
                  <span aria-hidden className="mt-0.5 font-bold text-green">
                    ✓
                  </span>
                  {a}
                </li>
              ))}
            </ul>
            <Link href={current.link.href} className="link-trace mt-auto pt-8">
              <span>{current.link.label}</span> <TraceArrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
