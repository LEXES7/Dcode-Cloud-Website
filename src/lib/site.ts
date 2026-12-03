export const site = {
  name: "Dcode Labs",
  tagline: "IT Solutions | AI Powered | SaaS Product",
  // Where existing customers sign in (the Payflow app). Empty = every "Sign in" link is hidden,
  // which is the case until the app has a public address.
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "",
  // Official social profiles: shown in the footer and listed in the structured data (sameAs).
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/dcode-labs-22593443b/" },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61597275923482" },
    { label: "Instagram", href: "https://www.instagram.com/dcode.labs/" },
  ] as { label: "LinkedIn" | "Facebook" | "Instagram"; href: string }[],
};

export type MenuLink = { href: string; label: string; note?: string; tag?: string };
export type NavItem =
  | { kind: "link"; href: string; label: string }
  | { kind: "menu"; label: string; intro: { title: string; body: string; href: string; cta: string }; links: MenuLink[] };

/** Header navigation: two dropdown menus, then plain links. */
export const nav: NavItem[] = [
  {
    kind: "menu",
    label: "Products",
    intro: {
      title: "An ERP you start one module at a time",
      body: "Payroll today. Sales and purchasing join the same sign-in, roles and audit log.",
      href: "/erp",
      cta: "See the ERP",
    },
    links: [
      { href: "/products/payflow", label: "Payflow", note: "Payroll with EPF, ETF and APIT", tag: "Live" },
      { href: "/products/crm", label: "CRM", note: "A sales pipeline managers can trust", tag: "Early access" },
      { href: "/products/procurement", label: "Procurement", note: "Purchase orders that match before payment", tag: "Early access" },
      { href: "/products/pos", label: "POS", note: "Point of sale for shops, restaurants and pharmacies", tag: "Built to order" },
      { href: "/services#software", label: "Custom modules", note: "Your process, on the same platform" },
    ],
  },
  {
    kind: "menu",
    label: "Services",
    intro: {
      title: "Have us build it",
      body: "Software, SaaS and websites from the team that runs a multi-tenant platform in production.",
      href: "/services",
      cta: "All services",
    },
    links: [
      { href: "/services#software", label: "Custom software and ERP", note: "Internal systems, portals, workflows" },
      { href: "/services#saas", label: "SaaS applications", note: "Build your own, or customize Odoo and ClickUp" },
      { href: "/services#websites", label: "Websites", note: "Fast, animated, easy to edit" },
      { href: "/services#integrations", label: "Integrations", note: "Zoho, banks, payment gateways" },
      { href: "/services#ai", label: "AI features", note: "Extraction, assistants, search" },
    ],
  },
  { kind: "link", href: "/#platform", label: "Platform" },
  { kind: "link", href: "/how-we-work", label: "How we work" },
];

export type ProductSlug = "payflow" | "crm" | "procurement" | "pos";

export type Product = {
  slug: ProductSlug;
  name: string;
  area: string;
  /** live: in use today. building: in development. order: built or set up for each client. */
  status: "live" | "building" | "order";
  statusLabel: string;
  headline: string;
  summary: string;
  bullets: string[];
  cta: { label: string; href: string };
  groups: { title: string; items: string[] }[];
};

export const products: Product[] = [
  {
    slug: "payflow",
    name: "Dcode Payflow",
    area: "Payroll",
    status: "live",
    statusLabel: "Live",
    headline: "Payroll that gets EPF, ETF and APIT right, then closes the books.",
    summary:
      "Run monthly payroll with approvals, lock finalized payslips so nobody can change them, and post a balanced journal to Zoho Books on its own.",
    bullets: [
      "Draft to paid in seven tracked steps, with a separate approver",
      "EPF C-Form, ETF return, APIT schedule and bank transfer files",
      "Employees download their own payslips",
    ],
    cta: { label: "Explore Payflow", href: "/products/payflow" },
    groups: [
      {
        title: "Run payroll",
        items: [
          "Monthly pay schedules on Asia/Colombo time",
          "Earnings, deductions and employer costs as configurable components",
          "Calculation runs in the background, so large companies never wait on a spinner",
          "Creator and approver can be forced to be different people",
        ],
      },
      {
        title: "Stay compliant",
        items: [
          "EPF 8% employee and 12% employer, ETF 3%",
          "APIT from the IRD monthly tables, including lump-sum payments",
          "Stamp duty on payslips above the threshold",
          "Rates stored as dated versions, so a new budget never rewrites history",
        ],
      },
      {
        title: "Close the month",
        items: [
          "Finalized payslips are locked at the database level",
          "Corrections go into the next run as adjustments, with the reason recorded",
          "Bank transfer files in SLIPS-compatible formats",
          "One balanced journal posted to Zoho Books per run",
        ],
      },
      {
        title: "Look after people",
        items: [
          "PDF payslips emailed to every employee",
          "Self-service access to past payslips",
          "Bank details and NIC numbers encrypted at rest",
          "Every view of bank details written to the audit log",
        ],
      },
    ],
  },
  {
    slug: "crm",
    name: "Dcode CRM",
    area: "Sales",
    status: "building",
    statusLabel: "In development",
    headline: "A sales pipeline your managers can trust.",
    summary:
      "Configurable stages with required fields at each gate, record-level visibility for reps, managers and teams, and forecasts built from what is really in the pipeline.",
    bullets: [
      "Stage gates checked by the server, so required fields can't be skipped",
      "Reps see their own deals, managers see their team's",
      "Custom fields, saved views and duplicate detection",
    ],
    cta: { label: "Join early access", href: "/contact?interest=crm" },
    groups: [
      {
        title: "Pipeline",
        items: [
          "Your own stages, probabilities and forecast categories",
          "Required fields per stage, enforced on save",
          "Stage history for every deal",
          "Weighted amounts that roll up into the forecast",
        ],
      },
      {
        title: "Accounts and contacts",
        items: [
          "Account hierarchies and branches",
          "Duplicate warnings on create, convert and import",
          "Tags, custom fields and saved views per team",
          "Imports with row-level error reports",
        ],
      },
      {
        title: "Visibility",
        items: [
          "Ownership, team and manager-hierarchy access",
          "Filters applied in the database, so reports never leak a row",
          "Transfer records when people change roles",
          "Seven role templates to start from",
        ],
      },
      {
        title: "Automation",
        items: [
          "Workflow rules: trigger, condition, action",
          "Runs in the background with retries",
          "Loop protection and a dead-letter queue",
          "Connected to Payflow on the same platform",
        ],
      },
    ],
  },
  {
    slug: "procurement",
    name: "Dcode Procurement",
    area: "Purchasing",
    status: "building",
    statusLabel: "In development",
    headline: "Purchase orders that match before anyone pays.",
    summary:
      "Requisitions, approvals, purchase orders and goods received notes in one flow, with three-way matching that flags price and quantity differences before an invoice is paid.",
    bullets: [
      "Approval limits by role and amount",
      "Three-way match: PO, GRN and supplier invoice",
      "Differences routed to the right approver",
    ],
    cta: { label: "Join early access", href: "/contact?interest=procurement" },
    groups: [
      {
        title: "Request",
        items: [
          "Purchase requisitions from any team",
          "Budgets checked as the request is raised",
          "Attach quotes and specifications",
          "Track every request to its PO",
        ],
      },
      {
        title: "Approve",
        items: [
          "Approval chains by amount, department and category",
          "Approve from email or the app",
          "Separation between requester and approver",
          "Full history in the audit log",
        ],
      },
      {
        title: "Order and receive",
        items: [
          "Purchase orders generated from approved requests",
          "Supplier records with tax and bank details",
          "Goods received notes, including partial deliveries",
          "Documents stored with the order",
        ],
      },
      {
        title: "Match and pay",
        items: [
          "Three-way match of PO, GRN and invoice",
          "Price and quantity tolerances you set",
          "Variances sent to the right approver",
          "Matched invoices synced to Zoho Books",
        ],
      },
    ],
  },
  {
    slug: "pos",
    name: "Dcode POS",
    area: "Point of sale",
    status: "order",
    statusLabel: "Built to order",
    headline: "A point of sale set up around how your business sells.",
    summary:
      "Checkout, stock and every outlet in one system, built for your shop, restaurant, supermarket or pharmacy, with sales posted to Zoho Books.",
    bullets: [
      "Checkout with receipts and card, cash or QR payments",
      "Stock that updates with every sale",
      "Every outlet in one dashboard",
    ],
    cta: { label: "Talk to us about a POS", href: "/contact?interest=pos" },
    groups: [
      {
        title: "Sell",
        items: [
          "Fast checkout at the counter",
          "Printed or emailed receipts",
          "Cash, card and QR payments",
        ],
      },
      {
        title: "Keep stock right",
        items: [
          "Stock levels update with every sale",
          "Low-stock alerts before you run out",
        ],
      },
      {
        title: "Run every outlet",
        items: [
          "Every shop or branch in one dashboard",
          "Sales and stock for each outlet in one place",
        ],
      },
      {
        title: "Built around your business",
        items: [
          "Set up for retail shops, restaurants and cafés, supermarkets and pharmacies",
          "Features built around how you work, as part of the project",
          "Sales post to Zoho Books",
          "Shares sign-in and roles with Payflow and the other Dcode modules",
        ],
      },
    ],
  },
];

/** The chip colour for a product status: green when live, amber in development, neutral when built to order. */
export const statusChip = (status: Product["status"]) => (status === "live" ? "chip-live" : status === "building" ? "chip-build" : "");

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
