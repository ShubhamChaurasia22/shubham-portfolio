"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Printer, Volume2, Square, Share2, BookmarkCheck, Bookmark } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface CaseStudyActionsProps {
  name: string;
  subtitle: string;
  role: string;
  period: string;
  clientOrOrg: string;
  summary: string;
  challenge: string;
  solution: string;
  stack: string[];
  liveUrl?: string;
  slug: string;
}

export function CaseStudyActions({
  name,
  subtitle,
  role,
  period,
  clientOrOrg,
  summary,
  challenge,
  solution,
  stack,
  liveUrl,
  slug,
}: CaseStudyActionsProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState<1 | 1.25>(1);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [endorsed, setEndorsed] = useState(false);

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    try {
      setEndorsed(window.localStorage.getItem(`dz_endorse_${slug}`) === "1");
    } catch {
      // ignore
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [slug]);

  const handleCopyBrief = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const brief = [
      `${name} — ${subtitle}`,
      `Org: ${clientOrOrg} | Role: ${role} | Period: ${period}`,
      `Summary: ${summary}`,
      `Stack: ${stack.join(", ")}`,
      `Case Study: ${origin}/projects/${slug}`,
      liveUrl ? `Live URL: ${liveUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      trackEvent("case_study_copy_brief", { project_slug: slug, project_name: name });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleSpeech = () => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;

    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }

    synth.cancel();
    const script = `${name}. ${subtitle}. Summary: ${summary} The challenge: ${challenge} The solution: ${solution}`;
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = rate;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    trackEvent("audio_brief_play", { project_slug: slug, project_name: name, rate });
    synth.speak(utterance);
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2 border border-ink-primary/35 bg-paper-alt/60 p-3">
      <span className="sr-only" aria-live="polite">
        {copied ? "Recruiter brief copied to clipboard." : speaking ? "Playing audio brief." : ""}
      </span>
      <button
        type="button"
        onClick={handleCopyBrief}
        className="inline-flex h-8 items-center gap-1.5 border border-ink-primary bg-transparent px-3 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? "Copied Brief" : "Copy Recruiter Brief"}</span>
      </button>

      <button
        type="button"
        onClick={() => {
          trackEvent("case_study_print", { project_slug: slug, project_name: name });
          window.print();
        }}
        className="inline-flex h-8 items-center gap-1.5 border border-ink-primary bg-transparent px-3 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
      >
        <Printer className="h-3.5 w-3.5" />
        <span>Print / Save PDF</span>
      </button>

      {speechSupported && (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSpeech}
            className={`inline-flex h-8 items-center gap-1.5 border border-ink-primary px-3 text-pin transition-colors cursor-pointer ${speaking
                ? "bg-ink-primary text-paper-base"
                : "bg-transparent text-ink-primary hover:bg-ink-primary hover:text-paper-base"
              }`}
          >
            {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{speaking ? "Stop Audio" : "Listen Brief"}</span>
          </button>
          <button
            type="button"
            onClick={() => setRate((r) => (r === 1 ? 1.25 : 1))}
            title="Toggle playback speed"
            className="inline-flex h-8 items-center border border-ink-primary bg-transparent px-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
          >
            {rate}x
          </button>
        </div>
      )}

      <button
        type="button"
        aria-pressed={endorsed}
        onClick={() => {
          const next = !endorsed;
          setEndorsed(next);
          try {
            window.localStorage.setItem(`dz_endorse_${slug}`, next ? "1" : "0");
          } catch {
            // ignore
          }
          if (next) trackEvent("project_endorse", { project_slug: slug, project_name: name });
        }}
        className={`inline-flex h-8 items-center gap-1.5 border border-ink-primary px-3 text-pin transition-colors cursor-pointer ${
          endorsed
            ? "bg-accent-press text-paper-base border-accent-press"
            : "bg-transparent text-ink-primary hover:bg-ink-primary hover:text-paper-base"
        }`}
      >
        {endorsed ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        <span>{endorsed ? "Endorsed" : "Endorse"}</span>
      </button>

      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <span className="text-pin text-ink-muted inline-flex items-center gap-1 mr-1">
          <Share2 className="h-3 w-3" aria-hidden="true" /> Share:
        </span>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            `https://www.imshubham.in/projects/${slug}`
          )}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent("case_study_share", { channel: "linkedin", project_slug: slug })}
          className="inline-flex h-8 items-center border border-ink-primary px-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
        >
          LinkedIn
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
            `${name}: ${subtitle} by @shubhamchaurasia`
          )}&url=${encodeURIComponent(`https://www.imshubham.in/projects/${slug}`)}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent("case_study_share", { channel: "x", project_slug: slug })}
          className="inline-flex h-8 items-center border border-ink-primary px-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
        >
          X
        </a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(
            `${name} (${subtitle}) — https://www.imshubham.in/projects/${slug}`
          )}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent("case_study_share", { channel: "whatsapp", project_slug: slug })}
          className="inline-flex h-8 items-center border border-ink-primary px-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}
