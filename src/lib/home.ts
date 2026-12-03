/* Homepage content for the 2026-11 redesign. Facts must match ../company/products.md. */

/** Homepage hero: both ways to work with Dcode, every product and every service. */
export const hero = {
  eyebrow: "ERP, POS and custom software",
  lines: ["Everything your business runs on.", "In one place."],
  sub: "Start with the modules you need today and add more as you grow. When no product fits, we build it on the same platform, with the same care.",
  primary: { label: "Explore products", href: "/#products" },
  secondary: { label: "Have us build it", href: "/services" },
  services: [
    { label: "Custom software", href: "/services#software" },
    { label: "SaaS applications", href: "/services#saas" },
    { label: "Websites", href: "/services#websites" },
    { label: "Integrations", href: "/services#integrations" },
    { label: "AI features", href: "/services#ai" },
  ],
};

/** Messages for the strip above the header. They rotate every few seconds, in a random order per visit. */
export const announcements = [
  { text: "New: Dcode POS for shops, restaurants, supermarkets and pharmacies.", short: "Dcode POS for your shop.", cta: { label: "See POS", href: "/products/pos" } },
  { text: "Dcode Payflow runs payroll with EPF, ETF and APIT, then posts to Zoho Books.", short: "Payroll with Dcode Payflow.", cta: { label: "See Payflow", href: "/products/payflow" } },
  { text: "An ERP you can start one module at a time.", short: "An ERP, one module at a time.", cta: { label: "See the ERP", href: "/erp" } },
  { text: "Dcode CRM: a sales pipeline your managers can trust.", short: "Dcode CRM for your sales team.", cta: { label: "See CRM", href: "/products/crm" } },
  { text: "Dcode Procurement: purchase orders that match before anyone pays.", short: "Dcode Procurement.", cta: { label: "See Procurement", href: "/products/procurement" } },
  { text: "Fast company websites with motion and illustration, like this one.", short: "Websites like this one.", cta: { label: "See websites", href: "/services#websites" } },
  { text: "Custom software and SaaS applications, built on the platform we run ourselves.", short: "Custom software and SaaS.", cta: { label: "See services", href: "/services" } },
];

/** What Dcode already fits into. Plain names, no third-party logos. */
export const worksWith = ["Zoho Books", "Zoho CRM", "SLIPS bank files", "EPF C-Form", "ETF returns", "IRD APIT tables", "T-10 certificates"];

/** Honest platform numbers, not customer counts. */
export const stats = [
  { value: "6", unit: "", label: "checks on every request before it reaches your data" },
  { value: "7", unit: "", label: "tracked steps from draft to paid, with a separate approver" },
  { value: "0", unit: "", label: "audit log entries anyone can edit, including us" },
  { value: "2", unit: "wk", label: "between working demos on every custom build" },
];

export type UseCase = {
  id: string;
  label: string;
  status: "live" | "building";
  before: string[];
  after: string[];
  link: { label: string; href: string };
};

export const useCases: UseCase[] = [
  {
    id: "payroll",
    label: "Payroll",
    status: "live",
    before: [
      "Salaries worked out in Excel and checked by eye",
      "EPF and ETF figures retyped into returns",
      "Bank transfers keyed in one by one",
      "Journals entered by hand in the accounts",
    ],
    after: [
      "Seven tracked steps from draft to paid, with a separate approver",
      "EPF C-Form, ETF return and APIT schedule from the same run",
      "One SLIPS-compatible bank file for every transfer",
      "One balanced journal posted to Zoho Books",
    ],
    link: { label: "Explore Payflow", href: "/products/payflow" },
  },
  {
    id: "purchasing",
    label: "Purchasing",
    status: "building",
    before: [
      "Purchase requests on email and chat",
      "Approvals nobody can trace later",
      "Invoices paid without checking what arrived",
    ],
    after: [
      "Requisitions checked against budget as they are raised",
      "Approval chains by amount, department and category",
      "Three-way match of PO, goods received and invoice before payment",
    ],
    link: { label: "About Procurement", href: "/products/procurement" },
  },
  {
    id: "sales",
    label: "Sales",
    status: "building",
    before: [
      "A pipeline spreadsheet only one person updates",
      "Forecasts built on gut feel",
      "Everyone sees every deal, or nobody does",
    ],
    after: [
      "Stages with required fields the server enforces",
      "Weighted forecasts from the real pipeline",
      "Reps see their own deals, managers see their team's",
    ],
    link: { label: "About CRM", href: "/products/crm" },
  },
];

/** The homepage payroll story: one Payflow run told in five scenes. Example data only. */
export const payrollStory = {
  eyebrow: "Payflow, step by step",
  title: "One payroll run, from draft to paid.",
  steps: [
    {
      id: "load",
      title: "Load",
      status: "Draft",
      body: "Employees, their pay components and the approvers are set up once and reused every month.",
      figure: { value: "42", label: "employees on this run" },
    },
    {
      id: "calculate",
      title: "Calculate",
      status: "Calculating",
      body: "EPF 8% and 12%, ETF 3%, APIT from the IRD tables and stamp duty, worked out for everyone in the background.",
      figure: { value: "LKR 168,075.00", label: "net pay for EMP-0042" },
    },
    {
      id: "approve",
      title: "Approve",
      status: "Approved",
      body: "A second person approves the run. Whoever prepared it cannot approve it.",
      figure: { value: "2 people", label: "one prepares the run, another approves it" },
    },
    {
      id: "lock",
      title: "Lock",
      status: "Finalized",
      body: "Finalized payslips are locked in the database. A correction goes into next month, with the reason recorded.",
      figure: { value: "42 payslips locked", label: "RUN-2026-11 · Finalized" },
    },
    {
      id: "pay",
      title: "Pay and post",
      status: "Paid",
      body: "One SLIPS bank file, payslips emailed, returns ready to file, and one balanced journal in Zoho Books.",
      figure: { value: "212,750.00 = 212,750.00", label: "Dr and Cr balanced in Zoho Books" },
    },
  ],
} as const;
