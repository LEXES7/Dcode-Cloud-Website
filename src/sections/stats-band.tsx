import { Reveal } from "@/components/reveal";
import { stats } from "@/lib/home";

export function StatsBand() {
  return (
    <section className="on-dark bg-graphite-900 text-white">
      <div className="container-x py-24 md:py-32">
        <Reveal>
          <h2 data-split className="h-section max-w-[22ch] text-white">
            Built to be trusted with payroll. <span className="text-graphite-400">Engineered like it matters.</span>
          </h2>
        </Reveal>
        <Reveal className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} data-reveal className="border-t border-graphite-700 pt-6">
              <p className="text-[4.5rem] font-semibold leading-none tracking-[-0.05em] text-white">
                {s.value}
                {s.unit && <span className="ml-1 text-[2rem] tracking-[-0.02em] text-signal-bright">{s.unit}</span>}
              </p>
              <p className="mt-4 max-w-[26ch] text-[1rem] leading-relaxed text-graphite-200">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
