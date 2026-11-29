import { NextResponse } from "next/server";
import { z } from "zod";
import { allowEnquiry, clientIp, sameSite, validSession } from "@/lib/assistant/guard";
import { contactSchema } from "@/lib/contact";
import { sendContactEmail } from "@/lib/contact-email";

/** An enquiry left in the assistant. Emailed to the whole team with the conversation so far. */

const transcriptSchema = z
  .array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(2000) }))
  .max(24)
  .optional()
  .default([]);

export async function POST(req: Request) {
  if (!sameSite(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!validSession(req)) return NextResponse.json({ error: "no-session" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Some fields need attention.", issues: parsed.error.issues.map((i) => ({ field: String(i.path[0] ?? ""), message: i.message })) },
      { status: 422 },
    );
  }
  if (parsed.data.website) return NextResponse.json({ ok: true }); // honeypot: pretend it worked
  if (!allowEnquiry(clientIp(req))) return NextResponse.json({ error: "slow-down" }, { status: 429 });

  const transcript = transcriptSchema.safeParse(body?.transcript);
  const delivery = await sendContactEmail(parsed.data, {
    source: "Website assistant",
    transcript: transcript.success ? transcript.data : [],
  });

  if (!delivery.ok) {
    if (delivery.reason === "not-configured" && process.env.NODE_ENV !== "production") {
      console.warn("[assistant] email not configured; enquiry not sent (dev only)", { interest: parsed.data.interest });
      return NextResponse.json({ ok: true, delivered: false });
    }
    return NextResponse.json({ error: "Your message could not be sent." }, { status: 503 });
  }
  console.info("[assistant] enquiry sent", { interest: parsed.data.interest });
  return NextResponse.json({ ok: true });
}
