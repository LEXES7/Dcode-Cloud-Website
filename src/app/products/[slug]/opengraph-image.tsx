import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { getProduct, products } from "@/lib/site";

export const alt = "Dcode Labs product: what it does and whether it is live";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) return ogImage({ eyebrow: "Dcode Labs", title: "Business software we build and run." });
  return ogImage({
    eyebrow: `${p.name} · ${p.area}`,
    title: p.headline,
    note: p.status === "live" ? "Live now" : p.status === "order" ? "Built to order" : "In development · early access",
  });
}
