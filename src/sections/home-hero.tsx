"use client";

import Link from "next/link";
import { useRef } from "react";
import { ModuleStack } from "@/components/module-stack";
import { TraceArrow } from "@/components/trace-arrow";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { hero } from "@/lib/home";
import { products } from "@/lib/site";

const H1 = "relative text-[clamp(2.6rem,5.6vw,5.4rem)] font-semibold leading-[0.97] tracking-[-0.05em] lg:max-w-[58%]";

/**
 * Gives each split word its position inside the headline, so every word shows its own slice of one
 * continuous colour stream (see .flow-word in globals.css). Runs again whenever SplitText re-splits.
 */
function placeWords(h1: HTMLElement, words: Element[]) {
  for (const word of words as HTMLElement[]) {
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = word;
    while (node && node !== h1) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    word.style.setProperty("--wx", `${x}px`);
    word.style.setProperty("--wy", `${y}px`);
  }
  h1.style.setProperty("--flow-h", `${h1.offsetHeight}px`);
}

export function HomeHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
        gsap.set(q(".hero-pre"), { visibility: "visible" });
        const h1 = q("h1")[0] as HTMLElement;
        // Words rise out of their own line masks; autoSplit re-splits (and re-places the colour
        // stream) when the web font lands or the width changes.
        SplitText.create(h1, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          wordsClass: "flow-word",
          onSplit: (self) => {
            placeWords(h1, self.words);
            h1.classList.add("flow-on");
            return gsap.from(self.words, { yPercent: 115, duration: 1.15, ease: "dc-out", stagger: 0.06, delay: 0.1 });
          },
        });
        // The colour stream rises into the words once they have settled and the web font is in.
        const started = performance.now();
        document.fonts.ready.then(() => {
          const wait = Math.max(0, 1.2 - (performance.now() - started) / 1000);
          ctx.add(() => gsap.delayedCall(wait, () => h1.classList.add("flow-in")));
        });
        return () => h1.classList.remove("flow-on", "flow-in");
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
        <div className="container-x relative flex min-h-[820px] flex-col justify-end pb-4 pt-[380px] lg:min-h-[max(760px,min(900px,calc(100svh-40px)))] lg:pt-[140px]">
          <p data-hero="eyebrow" className="hero-pre eyebrow">
            {hero.eyebrow}
          </p>
          {/* A colourful stream snakes through the words themselves (no copy of the text on top). */}
          <h1 className={`hero-pre mt-7 ${H1}`}>
            <span className="block [--base:var(--color-ink)]">{hero.lines[0]}</span>{" "}
            <span className="block text-faint [--base:var(--color-faint)]">{hero.lines[1]}</span>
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
                    className="inline-flex h-10 items-center rounded-full border border-line-2 bg-paper/80 px-4 text-[0.88rem] font-medium text-ink transition-colors hover:border-ink"
                  >
                    {p.name.replace("Dcode ", "")}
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
