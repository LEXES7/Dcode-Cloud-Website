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

function SocialIcon({ name }: { name: "LinkedIn" | "Facebook" | "Instagram" }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
  if (name === "LinkedIn")
    return (
      <svg {...common}>
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.06c.53-1 1.83-2.06 3.77-2.06C21.6 8.64 22 11.2 22 14.1V21h-4v-6.1c0-1.46-.03-3.33-2.03-3.33-2.03 0-2.34 1.59-2.34 3.23V21h-4V9Z" />
      </svg>
    );
  if (name === "Facebook")
    return (
      <svg {...common}>
        <path d="M13.5 21v-7.7h2.6l.4-3h-3V8.4c0-.87.24-1.46 1.49-1.46H16.6V4.25A21 21 0 0 0 14.3 4.1c-2.28 0-3.84 1.39-3.84 3.95v2.25H7.9v3h2.56V21h3.04Z" />
      </svg>
    );
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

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
          {site.social.length > 0 && (
            <ul className="mt-6 flex gap-2" aria-label="Dcode Labs on social media">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Dcode Labs on ${s.label}`}
                    className="grid h-11 w-11 place-items-center rounded-full border border-graphite-800 text-graphite-200 transition-colors hover:border-graphite-400 hover:text-white"
                  >
                    <SocialIcon name={s.label} />
                  </a>
                </li>
              ))}
            </ul>
          )}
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
