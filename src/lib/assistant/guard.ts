import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/*
 * Protection for the website assistant's API routes:
 *   - same-site check: other websites can't call our routes from a browser
 *   - a short-lived signed session cookie, issued only after a Cloudflare Turnstile
 *     check (when TURNSTILE_SECRET_KEY is set)
 *   - per-visitor and whole-site rate limits
 *
 * The rate limits live in memory, so each server instance counts on its own. With
 * Turnstile in front this is enough for a company site; a shared store (e.g. Redis)
 * would make them exact.
 */

export const SESSION_COOKIE = "dc_assistant";
const SESSION_TTL_S = 60 * 60 * 2; // 2 hours

/* ---------- visitor identity ---------- */

export function clientIp(req: Request): string {
  // On Vercel both headers are set by the platform (clients can't forge them there).
  const real = req.headers.get("x-real-ip");
  const fwd = req.headers.get("x-forwarded-for");
  return (real || fwd?.split(",")[0] || "unknown").trim();
}

/** Only accept browser calls from this site. */
export function sameSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/* ---------- signed session cookie ---------- */

// A dedicated secret if set; otherwise one derived from the Gemini key, so every
// server instance agrees without another setting. Local dev falls back to a random one.
const devSecret = randomBytes(32).toString("hex");
function secret(): string {
  if (process.env.ASSISTANT_SESSION_SECRET) return process.env.ASSISTANT_SESSION_SECRET;
  if (process.env.GEMINI_API_KEY) return createHash("sha256").update(`dcode-assistant-session:${process.env.GEMINI_API_KEY}`).digest("hex");
  return devSecret;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function newSession(): { value: string; maxAge: number } {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_S;
  const payload = `${exp}.${randomBytes(9).toString("base64url")}`;
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_TTL_S };
}

export function validSession(req: Request): boolean {
  const raw = req.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return false;
  const i = raw.lastIndexOf(".");
  if (i < 0) return false;
  const payload = raw.slice(0, i);
  const given = Buffer.from(raw.slice(i + 1));
  const expected = Buffer.from(sign(payload));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  return Number(payload.split(".")[0]) > Date.now() / 1000;
}

export function sessionCookieHeader(value: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/api/assistant; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

/* ---------- Cloudflare Turnstile ---------- */

let warned = false;
export function turnstileEnabled(): boolean {
  const on = Boolean(process.env.TURNSTILE_SECRET_KEY);
  if (!on && process.env.NODE_ENV === "production" && !warned) {
    warned = true;
    console.warn("[assistant] TURNSTILE_SECRET_KEY is not set: the bot check is off, only rate limits protect the assistant");
  }
  return on;
}

export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  if (!turnstileEnabled()) return true;
  if (!token || token.length > 2048) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/* ---------- rate limits ---------- */

const hits = new Map<string, number[]>();

/** True if the key is still under `max` hits in the last `windowMs`; records the hit if so. */
export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    // Keep memory bounded: drop the oldest keys.
    for (const k of [...hits.keys()].slice(0, 1000)) hits.delete(k);
  }
  return true;
}

const MIN = 60_000;
const DAY = 24 * 60 * MIN;

/** Chat: a few messages a minute per visitor, a daily cap per visitor and for the whole site. */
export function allowChat(ip: string): "ok" | "visitor" | "site" {
  if (!allow(`chat:min:${ip}`, 6, MIN)) return "visitor";
  if (!allow(`chat:day:${ip}`, 60, DAY)) return "visitor";
  const siteMax = Number(process.env.ASSISTANT_DAILY_LIMIT) || 1500;
  if (!allow("chat:site", siteMax, DAY)) return "site";
  return "ok";
}

export const allowEnquiry = (ip: string) => allow(`enquiry:${ip}`, 3, 60 * MIN);
export const allowSession = (ip: string) => allow(`session:${ip}`, 10, 10 * MIN);
