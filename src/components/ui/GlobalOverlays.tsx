"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";

const CommandPalette = dynamic(
  () => import("@/components/ui/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);
const ResumeAskDrawer = dynamic(
  () => import("@/components/ui/ResumeAskDrawer").then((m) => m.ResumeAskDrawer),
  { ssr: false }
);
const RetroTerminal = dynamic(
  () => import("@/components/ui/RetroTerminal").then((m) => m.RetroTerminal),
  { ssr: false }
);

export function GlobalOverlays() {
  const [mountCmd, setMountCmd] = useState(false);
  const [mountCli, setMountCli] = useState(false);
  const [mountAsk, setMountAsk] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        setMountCmd(true);
      } else if (e.key === "`" || e.key === "~") {
        setMountCli(true);
      }
    };
    const onOpenCli = () => setMountCli(true);
    const onOpenAsk = () => setMountAsk(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("dz-open-cli", onOpenCli);
    window.addEventListener("dz-open-ask", onOpenAsk);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dz-open-cli", onOpenCli);
      window.removeEventListener("dz-open-ask", onOpenAsk);
    };
  }, []);

  return (
    <>
      {mountCmd && <CommandPalette />}
      {mountCli && <RetroTerminal />}
      {mountAsk ? (
        <ResumeAskDrawer />
      ) : (
        <button
          type="button"
          onClick={() => {
            setMountAsk(true);
            setTimeout(() => window.dispatchEvent(new Event("dz-open-ask")), 50);
          }}
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 border-2 border-ink-primary bg-paper-base px-4 py-2.5 text-pin text-ink-primary shadow-lg hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
          aria-label="Ask AI about Shubham's resume"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent-press" aria-hidden="true" />
          <span>Ask AI</span>
        </button>
      )}
    </>
  );
}
