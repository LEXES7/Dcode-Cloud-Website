/* Homepage content for the 2026-11 redesign. Facts must match ../company/products.md. */

export const announcement = {
  text: "Dcode Payflow is live for Sri Lankan payroll. CRM and Procurement early access is open.",
  short: "Payflow is live.",
  cta: { label: "Join early access", href: "/contact?interest=crm" },
};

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
