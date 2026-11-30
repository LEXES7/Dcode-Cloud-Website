// Frequently asked questions. One copy, shared by the pages and the website assistant.

export type Faq = { q: string; a: string };

export const ERP_FAQ: Faq[] = [
  {
    q: "What is an ERP system?",
    a: "ERP (enterprise resource planning) software keeps a company's core processes, such as payroll, sales, purchasing and accounts, in one system with shared data. On the Dcode platform each process is a module, and people, roles and records are set up once for all of them.",
  },
  {
    q: "Can we start with payroll only?",
    a: "Yes. Payflow is live and works on its own. CRM and Procurement join the same sign-in and roles when they are released and when you are ready for them.",
  },
  {
    q: "Does it replace our accounting software?",
    a: "No. The modules post to Zoho Books, which stays your accounting system. Payflow posts one balanced journal per payroll run, and Procurement will sync matched invoices.",
  },
  {
    q: "Is it a cloud ERP?",
    a: "Yes. It runs in the browser on a multi-tenant platform. Each company's data is separated in the database, sensitive actions are written to an audit log, and backups are taken daily with restores we rehearse.",
  },
  {
    q: "Is it built for Sri Lankan rules?",
    a: "Payflow handles EPF, ETF, APIT and stamp duty, with LKR amounts and Asia/Colombo time. Rates are stored as dated versions, so a new budget never rewrites past payroll.",
  },
  {
    q: "Can you build modules for processes you don't cover?",
    a: "Yes. Custom modules are built on the same platform, so they share sign-in, roles and the audit log with the modules you already use.",
  },
];

export const PROCESS_FAQ: Faq[] = [
  {
    q: "How long does a custom software project take?",
    a: "Discovery and the prototype take two to four weeks together. Build length depends on scope, and the discovery estimate sets it out sprint by sprint before you commit to building.",
  },
  {
    q: "How do you price custom work?",
    a: "After discovery you get a written scope and an estimate for the build, broken down by sprint, so you know the cost before you commit to it.",
  },
  {
    q: "Can you work with the systems we already use?",
    a: "Yes. We connect to tools like Zoho Books and Zoho CRM, and to other systems through their APIs. Discovery lists every integration and every set of data that needs to move.",
  },
  {
    q: "What happens after launch?",
    a: "The same engineers keep running it: monitoring, tested backups, security updates and changes as your business moves. There is no handover to a separate support team.",
  },
  {
    q: "Should we build custom software or use one of your products?",
    a: "If Payflow, CRM, Procurement or a Dcode POS covers what you need, a product is usually the faster start. When your process is unusual, we build on the same platform, and the two can share one sign-in.",
  },
  {
    q: "Do you work with teams outside Sri Lanka?",
    a: "We are based in Sri Lanka and work on Sri Lanka time (UTC+05:30). The process is the same for teams elsewhere: video calls, a shared preview link and a demo every two weeks.",
  },
];
