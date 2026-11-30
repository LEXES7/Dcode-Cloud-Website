import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";
import { products } from "@/lib/site";

// When the content last really changed. Bump it when you edit pages, so search engines
// trust the date (a "now" that changes on every crawl teaches them to ignore it).
const UPDATED = new Date("2026-11-30");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = UPDATED;
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...products.map((p) => ({
      url: abs(`/products/${p.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p.status === "live" ? 0.9 : p.status === "order" ? 0.8 : 0.7,
    })),
    { url: abs("/erp"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: abs("/services"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: abs("/how-we-work"), lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: abs("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];
}
