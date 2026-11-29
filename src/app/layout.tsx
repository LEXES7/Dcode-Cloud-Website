import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { AssistantLauncher } from "@/components/assistant/launcher";
import { JsonLd } from "@/components/json-ld";
import { SmoothScroll } from "@/components/smooth-scroll";
import { AnnouncementBar, SiteHeader } from "@/components/site-header";
import { graph, ORG, organizationLd, SITE_URL, websiteLd } from "@/lib/seo";
import "./globals.css";

// Graphite & Signal type: Geist for display and text, Geist Mono for data and labels.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Dcode Labs | ERP, SaaS and custom software company in Sri Lanka",
    template: "%s · Dcode Labs",
  },
  description:
    "Sri Lankan IT company building ERP software for payroll, sales and purchasing, plus custom software, SaaS applications and websites for growing companies.",
  keywords: [
    "ERP system Sri Lanka",
    "ERP software",
    "IT company Sri Lanka",
    "SaaS application development",
    "payroll software Sri Lanka",
    "custom software development Sri Lanka",
    "web development Sri Lanka",
  ],
  applicationName: ORG.name,
  authors: [{ name: ORG.name, url: SITE_URL }],
  creator: ORG.name,
  publisher: ORG.name,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: { type: "website", siteName: ORG.name, locale: ORG.locale, url: "/" },
  twitter: { card: "summary_large_image" },
  // Google Search Console's HTML-tag verification code, if you verify that way instead of by DNS.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

const THEME_SCRIPT = `(function(){var e=document.documentElement;e.classList.add("js");var d=false;try{var t=localStorage.getItem("theme");d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches}catch(_){}e.dataset.theme=d?"dark":"light"})()`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint: picks the saved or device theme (no flash of
            the wrong one) and marks that JS will run, so the hero can wait for its entrance. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <AnnouncementBar />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <JsonLd data={graph(organizationLd(), websiteLd())} />
        <SmoothScroll />
        <AssistantLauncher />
      </body>
    </html>
  );
}
