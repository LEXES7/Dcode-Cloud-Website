"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/*
 * Eased, momentum-style scrolling for mouse wheels and trackpads (Lenis).
 * - Driven by GSAP's ticker and feeds ScrollTrigger, so scroll animations stay in step.
 * - Touch screens keep native scrolling (already smooth, and what people expect there).
 * - Off for anyone who asks for reduced motion.
 * - Elements marked data-lenis-prevent (e.g. the mobile menu) keep their own scrolling.
 */

let lenis: Lenis | null = null;

/** Scrolls the page smoothly when Lenis is running, natively otherwise. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 });
  else {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }
}

export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // If someone switches reduced motion on while here, step aside.
    const onChange = () => reduced.matches && instance.destroy();
    reduced.addEventListener("change", onChange);

    return () => {
      reduced.removeEventListener("change", onChange);
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
