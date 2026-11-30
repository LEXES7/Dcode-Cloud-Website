import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { TraceArrow } from "@/components/trace-arrow";
import { products, statusChip } from "@/lib/site";

export function ProductGrid() {
  return (
    <section id="products" className="py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <p data-reveal className="eyebrow">
            The Dcode platform
          </p>
          <h2 data-split className="h-section mt-6 max-w-[20ch]">
            Every module does one job. They share everything else.
          </h2>
        </Reveal>

        <Reveal className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              data-reveal
              className="group flex min-h-[300px] flex-col gap-4 rounded-[22px] border border-line bg-card p-7 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-ink"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">{p.area}</span>
                <span className={`chip chip-dot ${statusChip(p.status)}`}>{p.statusLabel}</span>
              </div>
              <p className="text-[1.6rem] font-semibold tracking-[-0.03em] text-ink">{p.name}</p>
              <p className="text-[1rem] leading-relaxed text-body">{p.summary}</p>
              <span className="link-trace mt-auto text-[0.95rem] group-hover:text-signal">
                <span>{p.status === "live" ? `Explore ${p.name.replace("Dcode ", "")}` : p.status === "order" ? "See what we build" : "See what is coming"}</span> <TraceArrow />
              </span>
            </Link>
          ))}
          <Link
            href="/services#software"
            data-reveal
            className="on-dark group flex min-h-[300px] flex-col gap-4 rounded-[22px] bg-graphite-900 p-7 text-white transition-transform duration-300 hover:-translate-y-1 sm:col-span-2"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="mono text-[0.7rem] uppercase tracking-[0.12em] text-graphite-200">Your process</span>
              <span className="mono rounded-md border border-graphite-700 px-2 py-1 text-[0.62rem] uppercase tracking-[0.1em] text-graphite-200">
                Built to order
              </span>
            </div>
            <p className="text-[1.6rem] font-semibold tracking-[-0.03em]">Custom modules</p>
            <p className="text-[1rem] leading-relaxed text-graphite-200">
              Inventory, field service, a customer portal: built on the same platform, with the same sign-in, roles and
              audit log.
            </p>
            <span className="link-trace mt-auto text-[0.95rem] group-hover:text-signal-bright">
              <span>Talk to an engineer</span> <TraceArrow />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
