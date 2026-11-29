import { NextResponse } from "next/server";
import { allow, clientIp, sameSite } from "@/lib/assistant/guard";
import { contactSchema } from "@/lib/contact";
import { sendContactEmail } from "@/lib/contact-email";

export async function POST(request: Request) {
  // Only this site's own form, and only a few enquiries per visitor per hour,
  // so nobody can script it to flood the team's inboxes or use up the email quota.
  if (!sameSite(request)) return NextResponse.json({ error: "This form can only be sent from the website." }, { status: 403 });
  if (!allow(`contact:${clientIp(request)}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: "Too many messages from this connection. Please try again later or email us." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The form could not be read. Refresh the page and try again." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Some fields need attention.",
        issues: parsed.error.issues.map((i) => ({ field: String(i.path[0] ?? ""), message: i.message })),
      },
      { status: 422 },
    );
  }

  // Bots fill the hidden field. Answer as if it worked and drop it.
  if (parsed.data.website) return NextResponse.json({ ok: true });

  // Email the team inbox. Later this can also create a lead in Dcode CRM.
  // Personal details are not logged.
  const delivery = await sendContactEmail(parsed.data);

  if (!delivery.ok) {
    // Local development without Brevo keys: accept the form so the flow can be tested.
    if (delivery.reason === "not-configured" && process.env.NODE_ENV !== "production") {
      console.warn("[contact] BREVO_API_KEY or CONTACT_FROM_EMAIL not set; enquiry not sent (dev only)", {
        interest: parsed.data.interest,
      });
      return NextResponse.json({ ok: true, delivered: false });
    }
    if (delivery.reason === "not-configured") console.error("[contact] email delivery is not configured");
    // Never tell someone their message arrived when it didn't.
    return NextResponse.json({ error: "Your message could not be sent." }, { status: 503 });
  }

  console.info("[contact] enquiry sent", { interest: parsed.data.interest, hasCompany: Boolean(parsed.data.company) });
  return NextResponse.json({ ok: true });
}
