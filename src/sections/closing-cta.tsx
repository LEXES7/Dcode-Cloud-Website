import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Spotlight } from "@/components/spotlight";
import { TraceArrow } from "@/components/trace-arrow";

export function ClosingCta() {
  return (
    <Spotlight className="border-t border-line py-28 md:py-40">
      <Reveal className="container-x relative flex flex-col items-center text-center">
        <div data-stage-rest className="flex flex-col items-center">
          <p data-reveal className="eyebrow">
            Next step
          </p>
          <h2 data-split className="mt-7 max-w-[16ch] text-[clamp(2.6rem,6.4vw,5.75rem)] leading-[0.98] tracking-[-0.05em]">
            Tell us what you need built or fixed.
          </h2>
          <p data-reveal className="lede mt-8 max-w-[38rem]">
            A Payflow demo for your payroll team, CRM or Procurement for sales and purchasing, a POS for your shop or restaurant, or a custom system or website. One
            half-hour conversation is enough to tell you whether we are the right fit.
          </p>
        </div>
        <div data-reveal data-stage-front className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/contact?interest=payflow" className="btn btn-primary">
            Book a Payflow demo <TraceArrow />
          </Link>
          <Link href="/contact?interest=custom" className="btn btn-ghost">
            Start a custom project
          </Link>
        </div>
      </Reveal>
    </Spotlight>
  );
}
