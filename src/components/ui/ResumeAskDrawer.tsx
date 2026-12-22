"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const QUICK_PROMPTS = [
  "What did Shubham build at PopSockets?",
  "Tell me about PicSzn & Octo",
  "What AI tools & SFCC skills does he have?",
  "How can I contact or hire him?",
];

export function ResumeAskDrawer() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("dz-open-ask", onOpen);
    return () => window.removeEventListener("dz-open-ask", onOpen);
  }, []);

  const ask = async (q: string) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    trackEvent("ai_ask_submit", { question_length: cleaned.length });
    setLoading(true);
    setAnswer(null);
    setSource(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleaned }),
      });
      const data = await res.json();
      setAnswer(data.answer ?? "Could not answer right now.");
      setSource(data.source === "groq" ? "Groq AI" : "Resume Archive");
    } catch {
      setAnswer("Could not reach the assistant right now. Try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(question);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 border-2 border-ink-primary bg-paper-base px-4 py-2.5 text-pin text-ink-primary shadow-lg hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
        aria-label="Ask AI about Shubham's resume"
      >
        <Sparkles className="h-3.5 w-3.5 text-accent-press" />
        <span>Ask My Resume</span>
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-md border-2 border-ink-primary bg-paper-base shadow-2xl overflow-hidden"
      role="dialog"
      aria-label="Ask About My Resume"
    >
      <div className="flex items-center justify-between border-b border-ink-primary bg-ink-primary text-paper-base px-4 py-3">
        <span className="text-pin inline-flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent-press" /> Ask The Resume Archive
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close assistant"
          className="p-0.5 hover:opacity-70 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setQuestion(prompt);
                ask(prompt);
              }}
              className="text-[10px] font-mono border border-ink-primary/40 bg-paper-alt px-2.5 py-1 text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {(loading || answer) && (
          <div className="border border-ink-primary bg-paper-alt p-3.5 text-sm text-ink-primary leading-relaxed space-y-1.5">
            {loading ? (
              <p className="text-pin text-ink-muted animate-pulse">Searching archive...</p>
            ) : (
              <>
                <p>{answer}</p>
                {source && (
                  <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-ink-muted pt-1">
                    Source: {source}
                  </p>
                )}
              </>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about SFCC, PopSockets, PicSzn..."
            className="flex-1 bg-paper-alt border border-ink-primary px-3 py-2 text-xs text-ink-primary outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-ink-primary text-paper-base px-3 py-2 hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
            aria-label="Ask question"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
