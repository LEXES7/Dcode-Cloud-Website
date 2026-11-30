import Link from "next/link";
import { Logo } from "./site-header";
import { ORG } from "@/lib/seo";
import { products, site } from "@/lib/site";

const columns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Products",
    links: [
      { href: "/erp", label: "ERP system" },
      ...products.map((p) => ({ href: `/products/${p.slug}`, label: p.name.replace("Dcode ", "") })),
      { href: "/services#software", label: "Custom modules" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/#platform", label: "Six security checks" },
      { href: "/erp", label: "Zoho Books integration" },
      { href: "/products/payflow", label: "Sri Lankan compliance" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services#software", label: "Custom software and ERP" },
      { href: "/services#saas", label: "SaaS applications" },
      { href: "/services#websites", label: "Websites" },
      { href: "/services#integrations", label: "Integrations" },
      { href: "/services#ai", label: "AI features" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/how-we-work", label: "How we work" },
      { href: "/contact", label: "Contact" },
      ...(site.appUrl ? [{ href: site.appUrl, label: "Sign in to Payflow" }] : []),
      { href: "/contact?interest=support", label: "Get support" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="on-dark bg-graphite-950 text-graphite-200">
      <div className="container-x grid gap-14 pb-10 pt-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo onDark className="h-9" />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed">
            An IT company in Sri Lanka. We build and run our own ERP and SaaS products, and we build custom software, SaaS
            applications and websites for other companies.
          </p>
          {ORG.email && (
            <a
              href={`mailto:${ORG.email}`}
              className="mt-6 inline-block text-[0.95rem] font-semibold text-white hover:text-signal-bright max-md:py-2.5"
            >
              {ORG.email}
            </a>
          )}
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-[0.9rem] font-semibold text-white">{col.title}</h2>
              <ul className="mt-5 space-y-3 max-md:mt-3 max-md:space-y-0">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[0.92rem] text-graphite-200 transition-colors hover:text-white max-md:inline-block max-md:py-[11px]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-3 border-t border-graphite-800 py-7 text-[0.85rem] text-graphite-400 max-md:pb-24 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dcode Labs.</p>
          <p className="mono text-[0.72rem] tracking-[0.08em]">Asia/Colombo · UTC+05:30</p>
        </div>
      </div>
    </footer>
  );
}
