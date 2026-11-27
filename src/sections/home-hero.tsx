"use client";

import Link from "next/link";
import { useRef } from "react";
import { ModuleStack } from "@/components/module-stack";
import { ProductStory } from "@/components/product-story";
import { TraceArrow } from "@/components/trace-arrow";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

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
          .from(q("[data-hero='window']"), { autoAlpha: 0, y: 40, duration: 1.2 }, 0.7);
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
            ERP and SaaS · Built in Sri Lanka
          </p>
          <h1 className="hero-pre mt-7 text-[clamp(3rem,6.6vw,6.25rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            <span className="block">Start with payroll.</span> <span className="block text-faint">Grow into an ERP.</span>
          </h1>
          <div className="mt-10 flex flex-col gap-8 lg:mt-14 lg:flex-row lg:items-end lg:justify-between">
            <p data-hero="sub" className="hero-pre lede max-w-[36rem]">
              Payflow runs EPF, ETF and APIT-ready payroll today. Sales and purchasing join the same sign-in, roles and audit log
              as they launch, and your accounts stay in Zoho Books.
            </p>
            <div data-hero="cta" className="hero-pre flex shrink-0 flex-wrap gap-3">
              <Link href="/contact?interest=payflow" className="btn bg-ink text-paper hover:bg-graphite-800 dark:hover:bg-white">
                Book a Payflow demo <TraceArrow />
              </Link>
              <Link href="/services" className="btn btn-ghost">
                Have us build it
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div data-hero="window" className="hero-pre container-x mt-16 lg:mt-20">
        <div className="rounded-[28px] border border-line bg-paper-2 p-2 md:p-4">
          <ProductStory slug="payflow" />
        </div>
      </div>
    </section>
  );
}
