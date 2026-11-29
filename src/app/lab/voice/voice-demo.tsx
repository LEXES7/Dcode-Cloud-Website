"use client";

import { useEffect, useRef, useState } from "react";
import { PixelWave, type WaveMode } from "@/components/pixel-wave";

const MODES: { id: WaveMode; label: string; note: string }[] = [
  { id: "idle", label: "Idle", note: "Waiting. Calm, warm white." },
  { id: "listening", label: "Listening", note: "Follows the voice. Try the microphone." },
  { id: "thinking", label: "Thinking", note: "Orange strands braid faster." },
  { id: "speaking", label: "Answering", note: "Brighter, with a speaking pulse." },
  { id: "error", label: "Error", note: "Turns red so a problem is obvious." },
];

// The automatic demo: what one question to Ask Dcode looks like.
const SCRIPT: { mode: WaveMode; ms: number }[] = [
  { mode: "idle", ms: 1800 },
  { mode: "listening", ms: 3200 },
  { mode: "thinking", ms: 2600 },
  { mode: "speaking", ms: 3800 },
];

export function VoiceDemo() {
  const [mode, setMode] = useState<WaveMode>("idle");
  const [mic, setMic] = useState<"off" | "on" | "blocked">("off");
  const [auto, setAuto] = useState(false);
  const level = useRef(0);
  const stopMic = useRef<() => void>(() => {});

  // Microphone loudness → level (0..1). Nothing is recorded or sent anywhere.
  async function toggleMic() {
    if (mic === "on") {
      stopMic.current();
      setMic("off");
      setMode("idle");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new AudioContext();
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize);
      let raf = 0;
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        level.current = Math.min(1, Math.sqrt(sum / buf.length) * 6);
        raf = requestAnimationFrame(tick);
      };
      tick();
      stopMic.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ac.close();
        level.current = 0;
      };
      setAuto(false);
      setMic("on");
      setMode("listening");
    } catch {
      setMic("blocked");
      setMode("error");
    }
  }

  useEffect(() => () => stopMic.current(), []);

  // Automatic demo, with a made-up voice while "listening" if the microphone is off.
  useEffect(() => {
    if (!auto) return;
    let i = 0;
    let timer = 0;
    let fake = 0;
    const step = () => {
      const s = SCRIPT[i % SCRIPT.length];
      setMode(s.mode);
      window.clearInterval(fake);
      if (s.mode === "listening" && mic !== "on") {
        fake = window.setInterval(() => (level.current = Math.random() < 0.25 ? 0.05 : 0.25 + Math.random() * 0.5), 120);
      } else if (mic !== "on") {
        level.current = 0;
      }
      i++;
      timer = window.setTimeout(step, s.ms);
    };
    step();
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(fake);
      if (mic !== "on") level.current = 0;
    };
  }, [auto, mic]);

  const pick = (m: WaveMode) => {
    setAuto(false);
    setMode(m);
  };
  const current = MODES.find((m) => m.id === mode)!;

  return (
    <div className="bg-graphite-950 text-graphite-200">
      <div className="container-x py-20 md:py-28">
        <p className="eyebrow text-graphite-400">Lab · Ask Dcode</p>
        <h1 className="mt-6 max-w-3xl text-[clamp(2.2rem,4.6vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
          A voice indicator made of light.
        </h1>
        <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-graphite-400">
          Light strands on an LED dot grid show what the assistant is doing. Pick a state, run the demo, or turn on your microphone and talk.
        </p>

        <PixelWave mode={mode} levelRef={level} className="mt-12 h-[clamp(220px,34vw,380px)] w-full rounded-[22px] border border-graphite-800" />

        <p role="status" className="mono mt-5 text-[0.85rem] text-graphite-400">
          <span className="text-white">{current.label}</span> · {current.note}
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Assistant state">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id && !auto}
              onClick={() => pick(m.id)}
              className={`h-11 rounded-full border px-5 text-[0.92rem] font-medium transition ${
                mode === m.id && !auto ? "border-white bg-white text-graphite-950" : "border-graphite-700 text-graphite-200 hover:border-graphite-400"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={auto}
            onClick={() => setAuto((a) => !a)}
            className="h-11 rounded-full border border-signal-bright px-5 text-[0.92rem] font-semibold text-signal-bright transition hover:bg-signal-bright hover:text-graphite-950"
          >
            {auto ? "Stop demo" : "Play a full question"}
          </button>
          <button
            type="button"
            aria-pressed={mic === "on"}
            onClick={toggleMic}
            className="h-11 rounded-full border border-graphite-700 px-5 text-[0.92rem] font-medium text-graphite-200 transition hover:border-graphite-400"
          >
            {mic === "on" ? "Turn microphone off" : "Use my microphone"}
          </button>
        </div>
        {mic === "blocked" && (
          <p className="mt-3 text-[0.9rem] text-red-300">The browser blocked the microphone. Allow it in the address bar to try listening.</p>
        )}
        <p className="mt-3 text-[0.8rem] text-graphite-400">The microphone only measures loudness in your browser. Nothing is recorded or sent.</p>

        {/* How it could sit inside the hub's chat */}
        <div className="mt-20 max-w-2xl">
          <p className="eyebrow text-graphite-400">In the Ask Dcode chat</p>
          <div className="mt-6 space-y-4 rounded-[22px] border border-graphite-800 bg-graphite-900 p-5 md:p-7">
            <div className="ml-auto w-fit max-w-[85%] rounded-3xl bg-graphite-800 px-5 py-3 text-[0.95rem] text-white">
              What&apos;s blocking the website redesign?
            </div>
            <div className="flex items-center gap-3">
              <PixelWave mode={mode === "idle" ? "thinking" : mode} cell={5} className="h-9 w-40 shrink-0 rounded-full" />
              <span className="text-[0.85rem] text-graphite-400">Reading project status and decisions…</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
