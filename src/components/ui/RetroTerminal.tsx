"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Terminal, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { experiences, projects, skillGroups } from "@/data/portfolio";

interface LogEntry {
  cmd?: string;
  out: string[];
  accent?: boolean;
}

const WELCOME: LogEntry = {
  out: [
    "SHUBHAM CHAURASIA // CLI EDITION (PRESS ` OR ESC TO TOGGLE)",
    "Type 'help' to list commands. Try: 'sudo hire shubham'",
  ],
  accent: true,
};

export function RetroTerminal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([WELCOME]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "Escape" && open) {
        setOpen(false);
        return;
      }
      if (!typing && (e.key === "`" || e.key === "~")) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("dz-open-cli", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("dz-open-cli", onOpen);
    };
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, open]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    const lower = cmd.toLowerCase();
    if (!cmd) return;

    if (lower === "clear") {
      setLogs([WELCOME]);
      return;
    }
    if (lower === "exit" || lower === "quit") {
      setOpen(false);
      return;
    }

    let out: string[] = [];
    let accent = false;

    if (lower === "help") {
      out = [
        "Commands:",
        "  whoami            -> Quick bio & role",
        "  experience        -> Work history (Merkle, HCL, PopSockets)",
        "  projects          -> All 9 shipped projects",
        "  skills            -> Full technical stack",
        "  skills --ai       -> AI tools & agents",
        "  open <page/slug>  -> Jump to home, projects, story, match, about, contact, or a project",
        "  resume            -> Download Resume PDF",
        "  contact           -> Direct email, phone & Cal.com links",
        "  sudo hire shubham -> Try it",
        "  clear / exit      -> Clear screen or close terminal",
      ];
    } else if (lower === "whoami") {
      out = [
        `${siteConfig.owner.fullName} (${siteConfig.owner.experienceYears})`,
        siteConfig.owner.role,
        siteConfig.owner.bioShort,
      ];
      accent = true;
    } else if (lower === "experience") {
      out = experiences.map((e) => `[${e.period}] ${e.company} | ${e.role}`);
    } else if (lower === "projects") {
      out = projects.map(
        (p) => `- ${p.slug.padEnd(25)} ${p.name} (${p.ownership.toUpperCase()}) -> ${p.liveUrl}`
      );
    } else if (lower === "skills --ai") {
      const ai = skillGroups.find((g) => g.category.toLowerCase().includes("ai"));
      out = ai ? [ai.category + ":", ai.items.join(", ")] : ["No AI skills group found."];
      accent = true;
    } else if (lower === "skills") {
      out = skillGroups.map((g) => `${g.category}: ${g.items.join(", ")}`);
    } else if (lower === "contact") {
      out = [
        `Email:    ${siteConfig.contact.email}`,
        `Phone:    ${siteConfig.contact.phone}`,
        `LinkedIn: ${siteConfig.contact.linkedinUrl}`,
        `GitHub:   ${siteConfig.contact.githubUrl}`,
        `15m Call: https://cal.com/shubham2201/15min`,
        `30m Call: https://cal.com/shubham2201/30min`,
      ];
    } else if (lower === "resume") {
      window.open(siteConfig.contact.resumePath, "_blank");
      out = ["Downloading Resume PDF..."];
    } else if (lower === "sudo hire shubham") {
      out = [
        "Permission granted. Good decision.",
        "Opening /contact so we can make it official...",
      ];
      accent = true;
      setTimeout(() => {
        setOpen(false);
        router.push("/contact");
      }, 900);
    } else if (lower.startsWith("open ")) {
      const target = lower.replace("open ", "").trim();
      const pages: Record<string, string> = {
        home: "/",
        projects: "/projects",
        story: "/story",
        match: "/match",
        about: "/about",
        contact: "/contact",
      };
      if (pages[target]) {
        setOpen(false);
        router.push(pages[target]);
        return;
      }
      const matchProj = projects.find((p) => p.slug === target || p.name.toLowerCase() === target);
      if (matchProj) {
        setOpen(false);
        router.push(`/projects/${matchProj.slug}`);
        return;
      }
      out = [`Target '${target}' not found. Run 'projects' to see valid slugs.`];
    } else {
      out = [`Unknown command: '${cmd}'. Type 'help' to see available commands.`];
    }

    setLogs((prev) => [...prev, { cmd, out, accent }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-primary/80 backdrop-blur-sm p-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio CLI terminal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl h-[70vh] border-2 border-paper-base bg-[#161614] text-[#d3cbc2] font-mono text-xs sm:text-sm flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#d3cbc2]/30 px-4 py-2.5 bg-[#1d1d1b]">
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.14em] text-[11px]">
            <Terminal className="h-3.5 w-3.5 text-[#b43b24]" />
            shubham@portfolio:~
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close terminal"
            className="p-1 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {logs.map((entry, idx) => (
            <div key={idx} className="space-y-1">
              {entry.cmd && (
                <p className="text-[#f0b49a]">
                  <span className="opacity-60">$ </span>
                  {entry.cmd}
                </p>
              )}
              {entry.out.map((line, i) => (
                <p
                  key={i}
                  className={`whitespace-pre-wrap leading-relaxed ${
                    entry.accent ? "text-[#f2ece4] font-medium" : "text-[#d3cbc2]/90"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#d3cbc2]/30 px-4 py-3 bg-[#1d1d1b]">
          <span className="text-[#b43b24] font-bold">$</span>
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type 'help' or 'sudo hire shubham'..."
            className="flex-1 bg-transparent text-[#f2ece4] outline-none placeholder:text-[#d3cbc2]/40"
          />
        </form>
      </div>
    </div>
  );
}
