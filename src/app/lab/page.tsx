import Link from "next/link";

export const metadata = { title: "Prototypes" };

const ITEMS = [
  { href: "/lab/voice", title: "Pixel voice indicator", body: "An LED dot-grid wave for Ask Dcode: idle, listening (follows your microphone), thinking, answering and error." },
];

export default function LabIndex() {
  return (
    <div className="container-x py-24">
      <p className="eyebrow">Lab · not public</p>
      <h1 className="h-section mt-6">Design prototypes</h1>
      <p className="lede mt-4 max-w-2xl">Experiments to try before anything reaches the real pages. Not linked from the site, and hidden from search engines.</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {ITEMS.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className="board block h-full p-7 transition hover:-translate-y-0.5">
              <p className="text-[1.25rem] font-semibold tracking-tight text-ink">{it.title} →</p>
              <p className="mt-2 text-body">{it.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
