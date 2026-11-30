import { NextResponse } from "next/server";
import { allowSession, clientIp, newSession, sameSite, sessionCookieHeader, verifyTurnstile } from "@/lib/assistant/guard";

/** Opens an assistant session after the bot check. Chat and enquiry calls need this cookie. */
export async function POST(req: Request) {
  if (!sameSite(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const ip = clientIp(req);
  if (!allowSession(ip)) return NextResponse.json({ error: "slow-down" }, { status: 429 });

  let token: string | undefined;
  try {
    token = ((await req.json()) as { token?: string }).token;
  } catch {
    token = undefined;
  }
  if (!(await verifyTurnstile(token, ip))) return NextResponse.json({ error: "check-failed" }, { status: 403 });

  const s = newSession();
  return NextResponse.json({ ok: true }, { headers: { "set-cookie": sessionCookieHeader(s.value, s.maxAge), "cache-control": "no-store" } });
}
