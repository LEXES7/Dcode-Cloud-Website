import { money } from "@/lib/format";
import { gsap } from "@/lib/gsap";

/*
 * One sale at a till, then what it changes. Example data.
 * Basket: 2,450 + 2 × 410 + 1,150 + 220 = 4,640.
 * Milk stock 6 → 4 (2 sold) trips the low-stock alert at 5.
 */

const ITEMS = [
  { name: "Basmati rice, 5 kg", qty: 1, price: 2450 },
  { name: "Fresh milk, 1 L", qty: 2, price: 410 },
  { name: "Sunflower oil, 1 L", qty: 1, price: 1150 },
  { name: "Bread loaf", qty: 1, price: 220 },
];
const TOTAL = ITEMS.reduce((s, it) => s + it.qty * it.price, 0);

const OUTLETS = [
  { name: "Fort", sales: 128 },
  { name: "Kandy", sales: 96 },
  { name: "Galle", sales: 74 },
];

export function PosCheckout() {
  return (
    <div className="board relative overflow-hidden p-5 md:p-7" data-pos-root>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">Fort outlet · Till 2 · Sale 1048</p>
          <p className="mt-1 font-display text-lg font-semibold tracking-tight text-ink md:text-xl">Checkout</p>
        </div>
        <span data-pos-status className="chip chip-build chip-dot">
          Scanning
        </span>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1.25fr_1fr]">
        {/* The receipt */}
        <div className="rounded-2xl border border-line bg-card p-4 shadow-[0_10px_24px_-18px_rgba(20,33,61,0.4)]">
          <ul className="space-y-1">
            {ITEMS.map((it, i) => (
              <li key={it.name} data-pos-item={i} className="grid grid-cols-[1fr_auto] items-baseline gap-2 rounded-lg px-2 py-1.5 text-[0.76rem]">
                <span className="truncate text-body">
                  {it.name}
                  {it.qty > 1 && <span className="mono text-muted"> × {it.qty}</span>}
                </span>
                <span className="mono text-ink">{money(it.qty * it.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t border-line px-2 pt-3">
            <span className="text-[0.8rem] font-semibold text-ink">Total</span>
            <span className="mono text-[1.15rem] font-medium text-ink">
              <span className="text-[0.7rem] text-muted">LKR </span>
              <span data-pos-total>{money(TOTAL)}</span>
            </span>
          </div>
          <div data-pos-paid className="mt-3 flex flex-wrap items-center gap-2 px-2 text-[0.72rem]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-soft px-2.5 py-1 font-semibold text-green-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-green" /> Paid by card
            </span>
            <span className="text-muted">Receipt emailed</span>
          </div>
        </div>

        {/* What the sale changed */}
        <div className="grid gap-3">
          <div data-pos-stock className="rounded-2xl border border-line bg-card p-4">
            <p className="mono text-[0.64rem] uppercase tracking-[0.12em] text-muted">Stock · Fort outlet</p>
            <div className="mt-2.5 flex items-baseline justify-between text-[0.76rem]">
              <span className="text-body">Basmati rice, 5 kg</span>
              <span className="mono text-ink">
                24 → <span data-pos-count-rice>23</span>
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between text-[0.76rem]">
              <span className="text-body">Fresh milk, 1 L</span>
              <span className="mono text-ink">
                6 → <span data-pos-count-milk>4</span>
              </span>
            </div>
            <p data-pos-alert className="mono mt-3 rounded-lg bg-amber-soft px-2.5 py-1.5 text-[0.68rem] text-amber-ink">
              Low stock: fresh milk, 4 left
            </p>
          </div>
          <div data-pos-outlets className="rounded-2xl bg-graphite-900 p-4">
            <p className="mono text-[0.64rem] uppercase tracking-[0.12em] text-graphite-200">Today · all outlets</p>
            <ul className="mt-2.5 space-y-1.5">
              {OUTLETS.map((o) => (
                <li key={o.name} className="flex items-baseline justify-between text-[0.76rem] text-white">
                  <span>{o.name}</span>
                  <span className="mono text-graphite-200">{o.sales} sales</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.7rem] text-graphite-200">Sales post to Zoho Books</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function buildPosTimeline(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const status = q("[data-pos-status]")[0] as HTMLElement;
  const setStatus = (label: string, tone: "live" | "build") => {
    if (!status) return;
    status.textContent = label;
    status.className = `chip chip-dot ${tone === "live" ? "chip-live" : "chip-build"}`;
  };
  const total = q("[data-pos-total]")[0] as HTMLElement;
  const shown = { v: 0 };

  const tl = gsap.timeline({ defaults: { ease: "dc-out" } });
  // Items are rung up one by one, and the total climbs with them
  let running = 0;
  ITEMS.forEach((it, i) => {
    const at = 0.2 + i * 0.45;
    running += it.qty * it.price;
    tl.from(q(`[data-pos-item='${i}']`), { autoAlpha: 0, x: -14, duration: 0.4 }, at).to(
      shown,
      { v: running, duration: 0.35, ease: "power2.out", onUpdate: () => total && (total.textContent = money(shown.v)) },
      at,
    );
  });

  // Paid, then the sale flows through to stock and the outlet totals
  tl.from(q("[data-pos-paid]"), { autoAlpha: 0, y: 8, duration: 0.45 }, 2.2)
    .from(q("[data-pos-stock]"), { autoAlpha: 0, y: 12, duration: 0.55 }, 2.6)
    .from(q("[data-pos-alert]"), { autoAlpha: 0, scale: 0.95, duration: 0.4, ease: "back.out(2)" }, 3.2)
    .from(q("[data-pos-outlets]"), { autoAlpha: 0, y: 12, duration: 0.55 }, 3.5);

  tl.eventCallback("onUpdate", () => {
    if (tl.time() < 2.2) setStatus("Scanning", "build");
    else setStatus("Paid", "live");
  });
  setStatus("Scanning", "build");
  return tl;
}
