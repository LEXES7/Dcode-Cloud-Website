import { worksWith } from "@/lib/home";

/** The systems and filings Dcode already fits into, as a slow endless band. Pauses on hover; still with reduced motion. */
export function WorksWith() {
  const items = [...worksWith, ...worksWith];
  return (
    <section aria-label="Works with" className="mt-16 border-y border-line md:mt-20">
      <div className="container-x flex flex-col gap-4 py-6 md:flex-row md:items-center md:gap-10">
        <p className="shrink-0 text-[0.9rem] text-muted">Built for how Sri Lankan companies already work</p>
        <div className="marquee marquee-mask min-w-0 flex-1 overflow-hidden">
          <ul className="marquee-track flex w-max motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:gap-y-2">
            {items.map((w, i) => (
              <li
                key={i}
                aria-hidden={i >= worksWith.length || undefined}
                className={`mono flex items-center gap-10 pr-10 text-[0.95rem] font-medium text-ink ${
                  i >= worksWith.length ? "motion-reduce:hidden" : ""
                }`}
              >
                {w}
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
