"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { announcements } from "@/lib/home";
import { nav, site, type NavItem } from "@/lib/site";
import { ThemeToggle } from "./theme-toggle";
import { TraceArrow } from "./trace-arrow";

/** Height of the announcement strip; the fixed header sits below it at the top of the page. */
const STRIP = 40;

/**
 * The logo: the mark plus "Dcode Labs" set in Geist. A stand-in until the
 * Dcode Labs logo file exists (the old wordmark image still says "Dcode Cloud").
 * `onDark` forces the light version, for always-dark surfaces like the footer.
 */
export function Logo({ className = "h-9", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {onDark ? (
        <Image src="/brand/logo-mark-dark.png" alt="" width={56} height={35} priority className={`${className} w-auto`} />
      ) : (
        <>
          <Image
            src="/brand/logo-mark.png"
            alt=""
            width={56}
            height={35}
            priority
            className={`${className} w-auto dark:hidden`}
          />
          <Image
            src="/brand/logo-mark-dark.png"
            alt=""
            width={56}
            height={35}
            priority
            className={`${className} hidden w-auto dark:block`}
          />
        </>
      )}
      <span className={`whitespace-nowrap text-[1.4rem] font-semibold tracking-[-0.035em] ${onDark ? "text-white" : "text-ink"}`}>
        Dcode <span className={onDark ? "text-brand-red-bright" : "text-brand-red"}>Labs</span>
      </span>
    </span>
  );
}

/** One line of news above the header. It scrolls away with the page. */
const ROTATE_MS = 5000;

/*
 * The strip above the header. Cycles through the announcements in a random order
 * (shuffled once per visit), one every few seconds, sliding up. It pauses while the
 * pointer is on it or a link inside has focus. With reduced motion it shows one
 * message and doesn't rotate.
 */
export function AnnouncementBar() {
  const [order, setOrder] = useState<number[]>(() => announcements.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  // Shuffle after the first render (server and browser must agree on the first message).
  useEffect(() => {
    const o = announcements.map((_, i) => i);
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    queueMicrotask(() => {
      setOrder(o);
      setStill(reduce);
    });
  }, []);

  useEffect(() => {
    if (paused || still) return;
    const t = window.setTimeout(() => setPos((p) => (p + 1) % announcements.length), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [pos, paused, still]);

  const a = announcements[order[pos]];
  return (
    <div
      className="relative z-[60] h-10 overflow-hidden bg-graphite-900 text-[0.85rem] text-white/80 dark:border-b dark:border-line"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div key={pos} className="container-x flex h-full items-center justify-center gap-3 motion-safe:animate-[dc-slide-up_.5s_cubic-bezier(.23,1,.32,1)]">
        <span className="hidden truncate md:inline">{a.text}</span>
        <span className="truncate md:hidden">{a.short}</span>
        <Link
          href={a.cta.href}
          className="inline-flex h-10 shrink-0 items-center font-semibold text-white underline decoration-signal-bright underline-offset-4 hover:text-signal-bright"
        >
          {a.cta.label} →
        </Link>
      </div>
    </div>
  );
}

function MenuPanel({ item, onNavigate }: { item: Extract<NavItem, { kind: "menu" }>; onNavigate: () => void }) {
  return (
    <div className="absolute inset-x-0 top-full z-10 pt-2">
      <div className="grid gap-2 rounded-[20px] border border-line bg-card p-2 shadow-[0_30px_60px_-30px_rgba(17,19,23,0.45)] md:grid-cols-12">
        <Link
          href={item.intro.href}
          onClick={onNavigate}
          className="group flex flex-col justify-between gap-6 rounded-[14px] bg-graphite-900 p-6 text-white md:col-span-4"
        >
          <div>
            <p className="text-[1.15rem] font-semibold leading-snug tracking-tight">{item.intro.title}</p>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-graphite-200">{item.intro.body}</p>
          </div>
          <span className="inline-flex items-center gap-2 text-[0.9rem] font-semibold text-signal-bright">
            {item.intro.cta} <TraceArrow />
          </span>
        </Link>
        <ul className="grid gap-1 p-2 sm:grid-cols-2 md:col-span-8">
          {item.links.map((l) => (
            <li key={l.href + l.label}>
              <Link
                href={l.href}
                onClick={onNavigate}
                className="group block rounded-xl px-4 py-3 transition-colors hover:bg-paper"
              >
                <span className="flex items-center gap-2 text-[0.98rem] font-semibold text-ink group-hover:text-signal">
                  {l.label}
                  {l.tag && (
                    <span
                      className={`mono rounded-md px-1.5 py-0.5 text-[0.62rem] font-medium uppercase tracking-[0.08em] ${
                        l.tag === "Live"
                          ? "bg-green-soft text-green-ink"
                          : l.tag === "Built to order"
                            ? "border border-line-2 text-body"
                            : "bg-signal-soft text-signal-deep dark:text-signal-bright"
                      }`}
                    >
                      {l.tag}
                    </span>
                  )}
                </span>
                {l.note && <span className="mt-0.5 block text-[0.85rem] text-muted">{l.note}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [scrollY, setScrollY] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const lastY = useRef(0);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrollY(y);
      // Hide while reading downwards, come back the moment the reader scrolls up.
      setHidden(y > 320 && y > lastY.current + 2);
      if (y < lastY.current - 2 || y <= 320) setHidden(false);
      if (y > 320 && y > lastY.current + 2) setMenu(null);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open && !menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setMenu(null);
    };
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, menu]);

  const close = () => {
    setOpen(false);
    setMenu(null);
  };
  const scrolled = scrollY > 8;
  // At the top of the page the bar sits flat; once you scroll (or open the phone menu) it lifts into a
  // rounded, floating bar. Opening a desktop dropdown must not change the bar's size, so at the top it
  // only gets a solid background behind the open menu.
  const floating = scrolled || open;
  const solid = !floating && menu !== null;

  return (
    <header
      ref={ref}
      className={`fixed inset-x-0 z-50 transition-[transform,padding] duration-500 ease-out-strong ${
        floating ? "px-3 md:px-6" : "px-0"
      } ${hidden && !open ? "-translate-y-[130%]" : "translate-y-0"}`}
      style={{
        top: Math.max(0, STRIP - scrollY),
        paddingTop: `calc(env(safe-area-inset-top, 0px) + ${floating ? 12 : 0}px)`,
      }}
    >
      <div
        onMouseLeave={() => setMenu(null)}
        className={`relative mx-auto border transition-[max-width,border-radius,background-color,border-color,box-shadow] duration-500 ease-out-strong ${
          floating
            ? "max-w-[1180px] rounded-[20px] border-line bg-paper/[0.97] shadow-[0_18px_40px_-24px_rgba(10,11,13,0.45)] md:bg-paper/85 md:backdrop-blur-xl md:backdrop-saturate-150"
            : solid
              ? "max-w-[1320px] rounded-none border-transparent border-b-line bg-paper"
              : "max-w-[1320px] rounded-none border-transparent bg-transparent"
        }`}
      >
        <div
          className={`flex items-center justify-between gap-6 transition-[height,padding] duration-500 ease-out-strong ${
            floating ? "h-[60px] pl-4 pr-2.5 md:pl-5" : "h-[72px] px-5 md:px-10"
          }`}
        >
          <Link href="/" onClick={close} className="relative flex shrink-0 items-center" aria-label="Dcode Labs home">
            <Logo className={`w-auto transition-[height] duration-500 ease-out-strong ${floating ? "h-8" : "h-9 md:h-10"}`} />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) =>
              item.kind === "link" ? (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={close}
                  onMouseEnter={() => setMenu(null)}
                  className="rounded-full px-4 py-2 text-[0.95rem] font-medium text-body transition-colors duration-200 hover:text-ink"
                >
                  {item.label}
                </Link>
              ) : (
                <div key={item.label} onMouseEnter={() => setMenu(item.label)}>
                  <button
                    type="button"
                    aria-expanded={menu === item.label}
                    onClick={() => setMenu((m) => (m === item.label ? null : item.label))}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors duration-200 hover:text-ink ${
                      menu === item.label ? "text-ink" : "text-body"
                    }`}
                  >
                    {item.label}
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${menu === item.label ? "rotate-180" : ""}`}
                    >
                      <path
                        d="M2 3.5l3 3 3-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  {menu === item.label && <MenuPanel item={item} onNavigate={close} />}
                </div>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            {site.appUrl && (
              <a
                href={site.appUrl}
                className="rounded-full px-4 py-2 text-[0.95rem] font-medium text-body transition-colors duration-200 hover:text-ink"
              >
                Sign in
              </a>
            )}
            <Link href="/contact?interest=payflow" className="btn btn-primary btn-sm">
              Book a demo <TraceArrow />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative grid h-10 w-10 place-items-center rounded-full border border-line-2 bg-card/70 transition-transform duration-150 active:scale-95"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span
                className={`absolute h-[2px] w-[18px] rounded-full bg-ink transition-transform duration-200 ease-out-strong ${
                  open ? "rotate-45" : "-translate-y-[4px]"
                }`}
              />
              <span
                className={`absolute h-[2px] w-[18px] rounded-full bg-ink transition-transform duration-200 ease-out-strong ${
                  open ? "-rotate-45" : "translate-y-[4px]"
                }`}
              />
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          data-lenis-prevent
          className={`absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-96px)] overflow-y-auto rounded-[20px] border border-line bg-paper shadow-[0_24px_48px_-24px_rgba(10,11,13,0.5)] transition-[opacity,transform] duration-200 ease-out-strong lg:hidden ${
            open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
          }`}
          inert={!open}
        >
          <nav aria-label="Mobile" className="flex flex-col px-5 pb-6 pt-2">
            {nav.map((item) =>
              item.kind === "link" ? (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={close}
                  className="border-b border-line py-4 text-2xl font-semibold tracking-tight text-ink"
                >
                  {item.label}
                </Link>
              ) : (
                <div key={item.label} className="border-b border-line py-4">
                  <p className="mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">{item.label}</p>
                  <ul className="mt-3 grid gap-1">
                    {item.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link
                          href={l.href}
                          onClick={close}
                          className="flex items-center gap-2 py-1.5 text-[1.1rem] font-semibold text-ink"
                        >
                          {l.label}
                          {l.tag && <span className="mono text-[0.62rem] uppercase tracking-[0.08em] text-muted max-md:text-[0.7rem]">{l.tag}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact?interest=payflow" onClick={close} className="btn btn-primary">
                Book a demo <TraceArrow />
              </Link>
              {site.appUrl && (
                <a href={site.appUrl} className="btn btn-ghost">
                  Sign in
                </a>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
