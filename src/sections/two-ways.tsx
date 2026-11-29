import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { TraceArrow } from "@/components/trace-arrow";

export function TwoWays() {
  return (
    <section className="pb-24 md:pb-32">
      <Reveal className="container-x grid gap-4 lg:grid-cols-2">
        <div data-reveal className="flex flex-col gap-5 rounded-[26px] border border-line bg-card p-9 md:p-12">
          <p className="mono text-[0.75rem] uppercase tracking-[0.12em] text-muted">Use our products</p>
          <h3 className="h-chapter">Run your business on Dcode.</h3>
          <p className="max-w-md text-[1.05rem] leading-relaxed text-body">
            Start with Payflow. Add CRM and Procurement when they launch. People, roles and records carry over, so
            nothing is entered twice.
          </p>
          <Link href="/erp" className="link-trace mt-auto pt-4">
            <span>See the ERP</span> <TraceArrow />
          </Link>
        </div>
        <div data-reveal className="on-dark flex flex-col gap-5 rounded-[26px] bg-signal p-9 text-white md:p-12">
          <p className="mono text-[0.75rem] uppercase tracking-[0.12em] text-white/80">Have us build it</p>
          <h3 className="h-chapter text-white">Software, SaaS and websites, built for you.</h3>
          <p className="max-w-md text-[1.05rem] leading-relaxed text-white/90">
            Clickable screens before any code, working software every two weeks, and the same engineers after launch.
          </p>
          <Link href="/services" className="link-trace mt-auto pt-4">
            <span>See custom services</span> <TraceArrow />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
