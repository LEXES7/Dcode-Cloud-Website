"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { PixelWave } from "@/components/pixel-wave";

// The panel (and everything it needs) loads only when someone opens the assistant.
const AssistantPanel = dynamic(() => import("./panel").then((m) => m.AssistantPanel), { ssr: false });

/** The "Ask Dcode" button, bottom right on every page. */
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {loaded && <AssistantPanel open={open} onClose={() => setOpen(false)} />}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setLoaded(true);
            setOpen(true);
          }}
          aria-haspopup="dialog"
          aria-label="Ask Dcode"
          className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-40 flex h-14 items-center gap-3 rounded-full border border-graphite-800 bg-graphite-950 p-2 text-white md:pr-5 shadow-[0_18px_40px_-16px_rgba(10,11,13,0.7)] transition-transform duration-200 hover:-translate-y-0.5 md:right-6"
        >
          <PixelWave mode="idle" cell={4} swing={2.2} animateOnTouch={false} className="h-10 w-10 rounded-full" />
          <span className="hidden text-[0.92rem] font-semibold md:inline">Ask Dcode</span>
        </button>
      )}
    </>
  );
}
