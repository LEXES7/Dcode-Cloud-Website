// The platform's request checks and shared services, in plain words.
// Shared by the homepage section and the website assistant.

export const CHECKS = [
  {
    title: "Who are you?",
    body: "A short-lived sign-in token is verified on every call. Sessions renew quietly, and a stolen refresh token is caught the moment it is reused.",
  },
  {
    title: "Which company?",
    body: "The company comes from the signed token, never from the browser. Switching companies issues a new token.",
  },
  {
    title: "Are you allowed?",
    body: "Roles per product. A payroll approver can approve runs. An employee sees only their own payslips.",
  },
  {
    title: "Database fence",
    body: "PostgreSQL row-level security. Even a query with a missing filter cannot read another company's rows.",
  },
  {
    title: "Scoped query",
    body: "The application filters by company as well, so there are two independent locks on the same door.",
  },
  {
    title: "Recorded",
    body: "Sensitive actions go to an append-only audit log. Nobody, including us, can edit an entry after it is written.",
  },
];

export const ALSO = [
  "One sign-in across products",
  "Email and in-app notifications",
  "Encrypted file storage",
  "Background jobs with retries",
  "Zoho Books and Zoho CRM connectors",
  "Daily backups with tested restores",
];
