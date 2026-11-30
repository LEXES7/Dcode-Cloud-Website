import { ApiError, GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { allowChat, clientIp, sameSite, validSession } from "@/lib/assistant/guard";
import { SYSTEM_INSTRUCTION } from "@/lib/assistant/knowledge";

/*
 * The website assistant's chat. Streams Gemini's reply as plain text.
 * Message text is never logged. Personal details are collected by a separate form
 * (/api/assistant/enquiry) and never sent to the model.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

const MODELS = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite"];

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "model"]), text: z.string().trim().min(1).max(1500) }))
    .min(1)
    .max(24)
    .refine((m) => m[m.length - 1].role === "user", "The last message must be the visitor's."),
});

const json = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!sameSite(req)) return json("forbidden", 403);
  if (!validSession(req)) return json("no-session", 401);

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json("bad-request", 400);

  const limit = allowChat(clientIp(req));
  if (limit === "visitor") return json("slow-down", 429);
  if (limit === "site") return json("busy", 503);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[assistant] GEMINI_API_KEY is not set");
    return json("busy", 503);
  }

  // Only the latest turns go to the model, to keep each request small.
  const contents = parsed.data.messages.slice(-12).map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
  const ai = new GoogleGenAI({ apiKey });

  // Try the main model, then the fallback if it is busy, over quota or unavailable.
  let stream: AsyncGenerator<{ text?: string }> | null = null;
  for (const model of MODELS) {
    try {
      stream = await ai.models.generateContentStream({
        model,
        contents,
        config: { systemInstruction: SYSTEM_INSTRUCTION, maxOutputTokens: 700, temperature: 0.4 },
      });
      break;
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      console.warn("[assistant] model unavailable", { model, status });
      if (![404, 429, 500, 503].includes(status)) break;
    }
  }
  if (!stream) return json("busy", 503);

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream!) {
          if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
        }
      } catch (err) {
        console.warn("[assistant] stream interrupted", { status: err instanceof ApiError ? err.status : 0 });
        controller.enqueue(encoder.encode("\n\nSorry, I lost my train of thought. You can ask again, or leave your details for the team.\n[[HANDOFF]]"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
