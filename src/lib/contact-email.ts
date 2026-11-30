import { INTERESTS, type ContactInput } from "./contact";
import { ORG } from "./seo";

/**
 * Sends a contact enquiry to the team inbox through Brevo's transactional
 * email API (the same provider the platform's notification module uses).
 * Server-only: reads the API key from the environment.
 *
 *   BREVO_API_KEY        Brevo API key (required)
 *   CONTACT_FROM_EMAIL   a sender verified in Brevo, on a domain we own (required)
 *   CONTACT_TO_EMAIL     inbox(es) that receive enquiries, comma-separated for the whole team (required;
 *                        there is deliberately no fallback, so leads never go to an unintended address)
 */

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

export type DeliveryResult = { ok: true } | { ok: false; reason: "not-configured" | "provider-error" };

/** Extra context for enquiries that come from the website assistant. */
export type EnquiryContext = { source: string; transcript: { role: "user" | "model"; text: string }[] };

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function compose(input: ContactInput, ctx?: EnquiryContext) {
  const interest = INTERESTS.find((i) => i.value === input.interest)?.label ?? input.interest;
  const who = input.company ? `${input.name} (${input.company})` : input.name;
  const subject = oneLine(`${ctx ? "Assistant" : "Website"} enquiry: ${interest} from ${who}`).slice(0, 200);
  const convo = (ctx?.transcript ?? []).map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.text.replace(/\[\[HANDOFF\]\]/g, "").trim()}`);

  const rows: [string, string][] = [
    ["Topic", interest],
    ["Name", input.name],
    ["Company", input.company || "-"],
    ["Email", input.email],
    ["Phone", input.phone || "-"],
  ];

  if (ctx) rows.push(["Came from", ctx.source]);

  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    input.message,
    ...(convo.length ? ["", "Conversation with the website assistant (as sent by the visitor's browser, not verified):", ...convo] : []),
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  const html = `<table cellpadding="4" style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#6b6b73;padding-right:16px">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("")}</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap;line-height:1.5">${escapeHtml(
    input.message,
  )}</p>${
    convo.length
      ? `<p style="font-family:sans-serif;font-size:13px;color:#6b6b73;margin-top:20px">Conversation with the website assistant (as sent by the visitor&#39;s browser, not verified):</p><div style="font-family:sans-serif;font-size:13px;line-height:1.5;white-space:pre-wrap;border-left:3px solid #e5e3dd;padding-left:12px">${convo.map(escapeHtml).join("<br>")}</div>`
      : ""
  }<p style="font-family:sans-serif;font-size:12px;color:#6b6b73">Reply to this email to answer them directly.</p>`;

  return { subject, text, html };
}

export async function sendContactEmail(input: ContactInput, ctx?: EnquiryContext): Promise<DeliveryResult> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = (process.env.CONTACT_TO_EMAIL || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (!apiKey || !from || to.length === 0) return { ok: false, reason: "not-configured" };

  const { subject, text, html } = compose(input, ctx);

  try {
    const res = await fetch(BREVO_URL, {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: `${ORG.name} website`, email: from },
        to: to.map((email) => ({ email })),
        replyTo: { email: input.email, name: oneLine(input.name) },
        subject,
        textContent: text,
        htmlContent: html,
        tags: [ctx ? "website-assistant" : "website-contact", input.interest],
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Status only: the response body can echo the enquirer's details.
      console.error("[contact] Brevo rejected the email", { status: res.status });
      return { ok: false, reason: "provider-error" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[contact] Brevo request failed", { error: err instanceof Error ? err.name : "unknown" });
    return { ok: false, reason: "provider-error" };
  }
}
