import { ScrollSort } from "@/components/scroll-sort";
import { pageMeta } from "@/lib/seo";
import { BeforeAfter } from "@/sections/before-after";
import { ClosingCta } from "@/sections/closing-cta";
import { HomeHero } from "@/sections/home-hero";
import { PayrollRun3D } from "@/sections/payroll-run-3d";
import { PlatformChecks } from "@/sections/platform-checks";
import { ProductGrid } from "@/sections/product-grid";
import { StatsBand } from "@/sections/stats-band";
import { TwoWays } from "@/sections/two-ways";
import { WorksWith } from "@/sections/works-with";

export const metadata = pageMeta({
  title: "Dcode Labs | ERP and custom software company in Sri Lanka",
  description:
    "Sri Lankan IT company building ERP software for payroll, sales and purchasing, plus custom software, SaaS applications and websites for growing companies.",
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <WorksWith />
      <PayrollRun3D />
      <ProductGrid />
      <StatsBand />
      <BeforeAfter />
      <TwoWays />
      <PlatformChecks />
      <ClosingCta />
      <ScrollSort />
    </>
  );
}
