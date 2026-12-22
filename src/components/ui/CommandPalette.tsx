"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  Copy,
  FileDown,
  Sparkles,
  Calendar,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { projects } from "@/data/portfolio";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  action: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const cal15Url =
    process.env.NEXT_PUBLIC_CAL_15_URL ||
    process.env.NEXT_PUBLIC_CAL_URL ||
    "https://cal.com/shubham2201/15min";
  const cal30Url =
    process.env.NEXT_PUBLIC_CAL_30_URL || "https://cal.com/shubham2201/30min";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("dz-open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dz-open-palette", onOpenEvent);
    };
  }, []);

  const items: CommandItem[] = useMemo(() => {
    const base: CommandItem[] = [
      {
        id: "ask-ai",
        label: "Ask About Shubham's Resume (AI)",
        group: "Actions",
        hint: "Groq Q&A",
        action: () => {
          setOpen(false);
          window.dispatchEvent(new Event("dz-open-ask"));
        },
      },
      {
        id: "copy-email",
        label: copied ? "Email Copied!" : `Copy Email (${siteConfig.contact.email})`,
        group: "Actions",
        hint: "Copy",
        action: () => {
          navigator.clipboard.writeText(siteConfig.contact.email).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        },
      },
      {
        id: "resume",
        label: "Download Resume PDF",
        group: "Actions",
        hint: "PDF",
        action: () => {
          setOpen(false);
          window.open(siteConfig.contact.resumePath, "_blank");
        },
      },
      ...(cal15Url
        ? [
            {
              id: "book-call-15",
              label: "Book a 15-Min Intro Call",
              group: "Actions",
              hint: "Cal.com",
              action: () => {
                setOpen(false);
                window.open(cal15Url, "_blank", "noreferrer");
              },
            },
          ]
        : []),
      ...(cal30Url
        ? [
            {
              id: "book-call-30",
              label: "Book a 30-Min Deep Dive Call",
              group: "Actions",
              hint: "Cal.com",
              action: () => {
                setOpen(false);
                window.open(cal30Url, "_blank", "noreferrer");
              },
            },
          ]
        : []),
      {
        id: "nav-home",
        label: "Home (Front Page)",
        group: "Pages",
        action: () => {
          setOpen(false);
          router.push("/");
        },
      },
      {
        id: "nav-projects",
        label: "All Projects Archive",
        group: "Pages",
        action: () => {
          setOpen(false);
          router.push("/projects");
        },
      },
      {
        id: "open-cli",
        label: "Open Retro CLI Terminal (`)",
        group: "Actions",
        hint: "Terminal",
        action: () => {
          setOpen(false);
          window.dispatchEvent(new Event("dz-open-cli"));
        },
      },
      {
        id: "nav-story",
        label: "Career Story (Horizontal Broadsheet)",
        group: "Pages",
        action: () => {
          setOpen(false);
          router.push("/story");
        },
      },
      {
        id: "nav-match",
        label: "AI Job-Match Analyzer (Paste JD)",
        group: "Pages",
        hint: "Groq AI",
        action: () => {
          setOpen(false);
          router.push("/match");
        },
      },
      {
        id: "nav-about",
        label: "About & Complete CV",
        group: "Pages",
        action: () => {
          setOpen(false);
          router.push("/about");
        },
      },
      {
        id: "nav-contact",
        label: "Contact & Dispatch",
        group: "Pages",
        action: () => {
          setOpen(false);
          router.push("/contact");
        },
      },
      ...projects.map((p) => ({
        id: `proj-${p.slug}`,
        label: p.name,
        group: "Projects",
        hint: p.impactBadge ?? p.ownership,
        action: () => {
          setOpen(false);
          router.push(`/projects/${p.slug}`);
        },
      })),
    ];
    return base;
  }, [router, copied, cal15Url, cal30Url]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink-primary/70 backdrop-blur-sm px-4 pt-20 sm:pt-28"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl border-2 border-ink-primary bg-paper-base shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-ink-primary px-4 py-3 bg-paper-alt">
          <Search className="h-4 w-4 text-ink-muted shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a project, page, or ask AI about my CV..."
            className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 text-ink-muted hover:text-ink-black cursor-pointer"
            aria-label="Close palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto divide-y divide-ink-primary/20">
          {filtered.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.id === "ask-ai" ? (
                    <Sparkles className="h-3.5 w-3.5 text-accent-press group-hover:text-paper-base shrink-0" />
                  ) : item.id === "copy-email" ? (
                    <Copy className="h-3.5 w-3.5 opacity-60 shrink-0" />
                  ) : item.id === "resume" ? (
                    <FileDown className="h-3.5 w-3.5 opacity-60 shrink-0" />
                  ) : item.id.startsWith("book-call") ? (
                    <Calendar className="h-3.5 w-3.5 opacity-60 shrink-0" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 opacity-50 shrink-0" />
                  )}
                  <span className="text-sm font-medium truncate">{item.label}</span>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.12em] opacity-60 shrink-0">
                  {item.hint ?? item.group}
                </span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="p-6 text-center text-xs font-mono text-ink-muted">
              No matches for &ldquo;{query}&rdquo;.
            </li>
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-ink-primary bg-paper-alt px-4 py-2 text-[10px] font-mono uppercase text-ink-muted">
          <span>CMD / CTRL + K</span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
}
