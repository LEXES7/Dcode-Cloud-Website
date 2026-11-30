"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { PixelWave, type WaveMode } from "@/components/pixel-wave";
import { INTERESTS } from "@/lib/contact";

/*
 * The website assistant ("Ask Dcode"). Answers come from Gemini through our own API.
 * Contact details go through the form below to our server and the team's inboxes,
 * never to the AI.
 */

type Msg = { role: "user" | "model"; text: string };

const GREETING =
  "Hi, I'm the Dcode Labs assistant. Ask me about Payflow, our ERP modules, or having software built. If you'd like a demo or a quote, I can pass your details to the team.";
const SUGGESTIONS = ["What does Payflow do?", "Can you build a custom system for us?", "How does a project work?", "I'd like a demo"];
const HANDOFF = /\[\[HANDOFF\]\]/g;
const LINKS = ["/products/payflow", "/products/procurement", "/products/crm", "/how-we-work", "/services", "/contact", "/erp"];
const STORE = "dc-assistant";
const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Turnstile = { render: (el: HTMLElement, opts: Record<string, unknown>) => string; remove: (id: string) => void };

/** Loads Cloudflare Turnstile and returns a token (or undefined when it isn't configured). */
function turnstileToken(host: HTMLElement): Promise<string | undefined> {
  if (!TURNSTILE_KEY) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const run = () => {
      const ts = (window as unknown as { turnstile?: Turnstile }).turnstile;
      if (!ts) return resolve(undefined);
      ts.render(host, {
        sitekey: TURNSTILE_KEY,
        appearance: "interaction-only",
        callback: (token: string) => resolve(token),
        "error-callback": () => resolve(undefined),
      });
    };
    if ((window as unknown as { turnstile?: Turnstile }).turnstile) return run();
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = run;
    s.onerror = () => resolve(undefined);
    document.head.appendChild(s);
  });
}

/** Paragraphs, "- " bullets, **bold**, and links to our own pages. Everything else stays text. */
function Rich({ text }: { text: string }) {
  const inline = (line: string) =>
    line.split(/(\[[^\]]{1,60}\]\(\/[a-z/-]+\)|\*\*[^*]+\*\*|\/(?:products\/(?:payflow|crm|procurement)|how-we-work|services|contact|erp)\b)/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
      const md = part.match(/^\[([^\]]+)\]\((\/[a-z/-]+)\)$/);
      if (md) {
        // Markdown links only to our own pages; anything else shows as plain text.
        return LINKS.includes(md[2]) ? (
          <Link key={i} href={md[2]} className="text-signal underline underline-offset-2">
            {md[1]}
          </Link>
        ) : (
          <Fragment key={i}>{md[1]}</Fragment>
        );
      }
      if (LINKS.includes(part))
        return (
          <Link key={i} href={part} className="text-signal underline underline-offset-2">
            {part}
          </Link>
        );
      return <Fragment key={i}>{part}</Fragment>;
    });
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l)))
          return (
            <ul key={i} className="my-1.5 list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="my-1.5 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

export function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Msg[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORE);
      return saved ? (JSON.parse(saved) as Msg[]) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<"idle" | "thinking" | "speaking" | "error">("idle");
  const [focused, setFocused] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState<"hidden" | "open" | "sending" | "sent">("hidden");
  const [issues, setIssues] = useState<Record<string, string>>({});
  const session = useRef<Promise<boolean> | null>(null);
  const turnstileHost = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Keep the conversation for this browser tab only.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-24)));
    } catch {
      /* storage unavailable: fine */
    }
  }, [messages]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, form, notice]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // One bot check per visit opens a short-lived session for chat and enquiries.
  const ensureSession = useCallback(() => {
    session.current ??= (async () => {
      const token = turnstileHost.current ? await turnstileToken(turnstileHost.current) : undefined;
      const res = await fetch("/api/assistant/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) session.current = null;
      return res.ok;
    })();
    return session.current;
  }, []);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || phase === "thinking" || phase === "speaking") return;
    setNotice(null);
    const history: Msg[] = [...messages, { role: "user", text: q.slice(0, 1500) }];
    setMessages(history);
    setInput("");
    setPhase("thinking");

    const fail = (msg: string, showForm = true) => {
      setNotice(msg);
      setPhase("error");
      if (showForm) setForm((f) => (f === "sent" ? f : "open"));
      setTimeout(() => setPhase("idle"), 2500);
    };

    try {
      if (!(await ensureSession())) return fail("I couldn't confirm you're a person. Refresh the page and try again, or leave your details below.");
      let res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (res.status === 401) {
        session.current = null;
        if (await ensureSession())
          res = await fetch("/api/assistant/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history }) });
      }
      if (res.status === 429) return fail("That's a lot of questions at once. Give it a minute, or leave your details and the team will reply.");
      if (!res.ok || !res.body) return fail("The assistant is busy right now. Leave your details and the team will reply by email.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      setMessages((m) => [...m, { role: "model", text: "" }]);
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setPhase("speaking");
        const shown = answer.replace(HANDOFF, "").replace(/\[\[?H?A?N?D?O?F?F?\]?$/, "");
        setMessages((m) => [...m.slice(0, -1), { role: "model", text: shown }]);
      }
      const handoff = HANDOFF.test(answer);
      HANDOFF.lastIndex = 0;
      setMessages((m) => [...m.slice(0, -1), { role: "model", text: answer.replace(HANDOFF, "").trim() }]);
      if (handoff) setForm((f) => (f === "sent" ? f : "open"));
      setPhase("idle");
    } catch {
      fail("Something went wrong on the way. Check your connection and try again.");
    }
  };

  const submitEnquiry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setIssues({});
    setForm("sending");
    try {
      if (!(await ensureSession())) throw new Error("session");
      const res = await fetch("/api/assistant/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, transcript: messages.slice(-12) }),
      });
      const out = (await res.json().catch(() => ({}))) as { issues?: { field: string; message: string }[] };
      if (res.status === 422 && out.issues) {
        setIssues(Object.fromEntries(out.issues.map((i) => [i.field, i.message])));
        setForm("open");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setForm("sent");
      setMessages((m) => [
        ...m,
        { role: "model", text: `Thanks, ${data.name.split(" ")[0]}. The team has your message and will reply to ${data.email}, usually within one working day.` },
      ]);
    } catch {
      setForm("open");
      setNotice("Your details couldn't be sent. Please try again in a minute, or use the contact page.");
    }
  };

  const mode: WaveMode =
    phase === "thinking" ? "thinking" : phase === "speaking" ? "speaking" : phase === "error" ? "error" : focused && input ? "listening" : "idle";
  const busy = phase === "thinking" || phase === "speaking";
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
  const field =
    "w-full rounded-xl border border-line-2 bg-card px-3 py-2 text-[0.9rem] text-ink outline-none transition-colors focus:border-ink";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="assistant-title"
      hidden={!open}
      className="fixed inset-0 z-[70] flex flex-col bg-paper md:inset-auto md:bottom-6 md:right-6 md:h-[min(660px,calc(100dvh-48px))] md:w-[400px] md:overflow-hidden md:rounded-[24px] md:border md:border-line md:shadow-[0_30px_80px_-30px_rgba(10,11,13,0.55)]"
    >
      {/* Header: the pixel wave is the assistant's face */}
      <div className="relative shrink-0 bg-graphite-950 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p id="assistant-title" className="font-semibold">
              Ask Dcode
            </p>
            <p className="text-[0.75rem] text-graphite-400">AI assistant · answers can be wrong</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close assistant" className="grid h-11 w-11 place-items-center rounded-full text-graphite-200 hover:bg-graphite-800 hover:text-white">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <PixelWave mode={mode} cell={5} swing={2} className="mt-2 h-20 w-full rounded-xl" />
      </div>

      {/* Conversation */}
      <div ref={log} data-lenis-prevent aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[0.93rem] leading-relaxed">
        <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-card px-4 py-2.5 text-body">{GREETING}</div>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-line-2 bg-card px-3 py-1.5 text-[0.82rem] font-medium text-ink hover:border-ink">
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-graphite-900 px-4 py-2.5 text-white dark:bg-graphite-200 dark:text-graphite-950">
              {m.text}
            </div>
          ) : (
            <div key={i} className="max-w-[88%] rounded-2xl rounded-tl-md bg-card px-4 py-2.5 text-body">
              {m.text ? <Rich text={m.text} /> : <span className="text-muted">Thinking…</span>}
            </div>
          ),
        )}
        {notice && <p className="rounded-xl bg-signal-soft px-3 py-2 text-[0.85rem] text-signal-deep dark:text-signal-bright">{notice}</p>}

        {/* Contact form: goes to the team, never to the AI */}
        {(form === "open" || form === "sending") && (
          <form onSubmit={submitEnquiry} className="space-y-2.5 rounded-2xl border border-line bg-card p-4" noValidate>
            <p className="font-semibold text-ink">Leave your details for the team</p>
            <p className="text-[0.78rem] text-muted">This goes straight to the Dcode Labs team, not to the AI.</p>
            <input name="name" autoComplete="name" placeholder="Your name" aria-label="Your name" className={field} required />
            {issues.name && <p className="text-[0.78rem] text-signal">{issues.name}</p>}
            <input name="email" type="email" autoComplete="email" placeholder="Email" aria-label="Email" className={field} required />
            {issues.email && <p className="text-[0.78rem] text-signal">{issues.email}</p>}
            <div className="flex gap-2">
              <input name="phone" type="tel" autoComplete="tel" placeholder="Phone (optional)" aria-label="Phone (optional)" className={field} />
              <input name="company" autoComplete="organization" placeholder="Company (optional)" aria-label="Company (optional)" className={field} />
            </div>
            <select name="interest" aria-label="What would you like to talk about?" defaultValue="" className={field} required>
              <option value="" disabled>
                What would you like to talk about?
              </option>
              {INTERESTS.map((i) => (
                <option key={i.value} value={i.value}>
                  {i.label}
                </option>
              ))}
            </select>
            {issues.interest && <p className="text-[0.78rem] text-signal">{issues.interest}</p>}
            <textarea name="message" rows={3} defaultValue={lastUser} placeholder="What do you need?" aria-label="What do you need?" className={field} required />
            {issues.message && <p className="text-[0.78rem] text-signal">{issues.message}</p>}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div className="flex items-center gap-2 pt-1">
              <button disabled={form === "sending"} className="btn btn-primary btn-sm disabled:opacity-60">
                {form === "sending" ? "Sending…" : "Send to the team"}
              </button>
              <button type="button" onClick={() => setForm("hidden")} className="px-2 text-[0.85rem] text-muted hover:text-ink">
                Not now
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-line bg-paper px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        <div ref={turnstileHost} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-end gap-2 rounded-[20px] border border-line-2 bg-card p-1.5 pl-4 focus-within:border-ink"
        >
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            maxLength={1500}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(input);
              }
            }}
            placeholder="Ask about Payflow, ERP or custom software…"
            aria-label="Your question"
            className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[0.93rem] text-ink outline-none placeholder:text-faint focus-visible:outline-none"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-opacity disabled:opacity-35">
            <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
        <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[0.72rem] text-muted">
          <span>Please don&apos;t share personal details in the chat.</span>
          {form !== "sent" && (
            <button type="button" onClick={() => setForm("open")} className="shrink-0 font-semibold text-signal hover:underline">
              Talk to the team
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
