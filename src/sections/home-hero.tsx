"use client";

import Link from "next/link";
import { useRef } from "react";
import { ModuleStack } from "@/components/module-stack";
import { TraceArrow } from "@/components/trace-arrow";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { hero } from "@/lib/home";
import { products } from "@/lib/site";

// Status dot colour for each product chip.
const DOT = { live: "bg-green", building: "bg-amber", order: "bg-faint" } as const;

export function HomeHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(q(".hero-pre"), { visibility: "visible" });
        // Words rise out of their own line masks; autoSplit re-measures once the web font lands.
        SplitText.create(q("h1")[0], {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) => gsap.from(self.words, { yPercent: 115, duration: 1.15, ease: "dc-out", stagger: 0.06, delay: 0.1 }),
        });
        gsap
          .timeline({ defaults: { ease: "dc-out" } })
          .from(q("[data-hero='eyebrow']"), { autoAlpha: 0, y: 10, duration: 0.7 }, 0)
          .from(q("[data-hero='sub'], [data-hero='cta'] > *"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.07 }, 0.5)
          .from(q("[data-hero='chips'] li"), { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.03 }, 0.8);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative">
      <div className="relative overflow-hidden">
        <ModuleStack className="absolute inset-0 h-full w-full" />
        <div className="container-x relative flex min-h-[820px] flex-col justify-end pb-4 pt-[360px] lg:min-h-[max(760px,min(900px,calc(100svh-40px)))] lg:pt-[140px]">
          <p data-hero="eyebrow" className="hero-pre eyebrow">
            {hero.eyebrow}
          </p>
          <h1 className="hero-pre mt-7 text-[clamp(2.6rem,5.6vw,5.4rem)] font-semibold leading-[0.97] tracking-[-0.05em] lg:max-w-[58%]">
            <span className="block">{hero.lines[0]}</span> <span className="block text-faint">{hero.lines[1]}</span>
          </h1>
          <div className="mt-10 flex flex-col gap-8 lg:mt-14 lg:flex-row lg:items-end lg:justify-between">
            <p data-hero="sub" className="hero-pre lede max-w-[36rem]">
              {hero.sub}
            </p>
            <div data-hero="cta" className="hero-pre flex shrink-0 flex-wrap gap-3">
              <Link href={hero.primary.href} className="btn bg-ink text-paper hover:bg-graphite-800 dark:hover:bg-white">
                {hero.primary.label} <TraceArrow />
              </Link>
              <Link href={hero.secondary.href} className="btn btn-ghost">
                {hero.secondary.label}
              </Link>
            </div>
          </div>
          {/* Everything we offer, one tap away */}
          <div data-hero="chips" className="hero-pre mt-10 grid gap-3 border-t border-line pt-6 lg:grid-cols-[auto_1fr] lg:gap-x-8">
            <p className="mono pt-2 text-[0.7rem] uppercase tracking-[0.12em] text-muted">Products</p>
            <ul className="flex flex-wrap gap-2">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-line-2 bg-paper/80 px-4 text-[0.88rem] font-medium text-ink transition-colors hover:border-ink"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${DOT[p.status]}`} aria-hidden="true" />
                    {p.name.replace("Dcode ", "")}
                    <span className="text-[0.75rem] text-muted">{p.statusLabel}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mono pt-2 text-[0.7rem] uppercase tracking-[0.12em] text-muted">Services</p>
            <ul className="flex flex-wrap gap-2">
              {hero.services.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="inline-flex h-10 items-center rounded-full border border-line-2 bg-paper/80 px-4 text-[0.88rem] font-medium text-ink transition-colors hover:border-ink"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
