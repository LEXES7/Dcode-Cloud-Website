import { worksWith } from "@/lib/home";

/** The systems and filings Dcode already fits into: honest proof until there are customer logos to show. */
export function WorksWith() {
  return (
    <section aria-label="Works with" className="mt-20 border-y border-line md:mt-28">
      <div className="container-x flex flex-col gap-4 py-7 md:flex-row md:items-center md:gap-12">
        <p className="shrink-0 text-[0.9rem] text-muted">Built for how Sri Lankan companies already work</p>
        <ul className="flex flex-wrap gap-x-9 gap-y-2">
          {worksWith.map((w) => (
            <li key={w} className="mono text-[0.92rem] font-medium text-ink">
              {w}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
