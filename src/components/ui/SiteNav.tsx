"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, FileDown, Terminal } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PaperSoundToggle } from "@/components/ui/PaperSoundToggle";
import { LiveDateline } from "@/components/ui/LiveDateline";
import { trackEvent } from "@/lib/analytics";

export function SiteNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (drawerOpen) {
      closeBtnRef.current?.focus();
    }
  }, [drawerOpen]);

  // Keyboard-first: `I` opens index overlay, `Esc` closes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === "i" || e.key === "I") {
        setDrawerOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const primaryLinks = siteConfig.nav.filter((item) => item.href !== "/projects?category=sfcc");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink-primary bg-paper-base">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 h-14">
          {/* Left: Live IST Clock & Open-Meteo Weather */}
          <LiveDateline />

          {/* Center: Editorial Masthead Wordmark */}
          <Link
            href="/"
            className="font-editorial italic font-semibold text-xl sm:text-2xl tracking-tight text-ink-primary hover:opacity-70 transition-opacity"
          >
            {siteConfig.owner.fullName}
          </Link>

          {/* Right: CLI + Sound Toggle + Resume + Index Trigger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("dz-open-cli"))}
              aria-label="Open CLI terminal"
              title="Open CLI (`)"
              className="hidden sm:inline-flex h-8 items-center justify-center gap-1.5 border border-ink-primary bg-transparent px-3 text-pin leading-none whitespace-nowrap text-ink-primary transition-colors hover:bg-ink-primary hover:text-paper-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper-base cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              <span>CLI</span>
            </button>
            <PaperSoundToggle />
            <a
              href={siteConfig.contact.resumePath}
              download
              className="hidden sm:inline-flex h-8 items-center justify-center gap-1.5 border border-ink-primary bg-transparent px-3 text-pin leading-none whitespace-nowrap text-ink-primary transition-colors hover:bg-ink-primary hover:text-paper-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper-base"
            >
              <FileDown className="h-3.5 w-3.5 shrink-0" />
              <span>Resume PDF</span>
            </a>
            <button
              type="button"
              onClick={() => {
                trackEvent("nav_index_open");
                setDrawerOpen(true);
              }}
              aria-label="Open navigation index"
              aria-expanded={drawerOpen}
              className="inline-flex h-8 items-center justify-center gap-1.5 border border-ink-primary bg-ink-primary px-3 text-pin leading-none whitespace-nowrap text-paper-base transition-colors hover:bg-accent-press hover:border-accent-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper-base cursor-pointer"
            >
              <Menu className="h-3.5 w-3.5 shrink-0" />
              <span>Index</span>
            </button>
          </div>
        </div>

        {/* Secondary slim editorial nav bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-8 border-t border-ink-primary/25 py-1.5 px-4 bg-paper-alt/60"
        >
          {primaryLinks.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={`text-pin transition-colors pb-0.5 ${isActive
                  ? "text-ink-black border-b-2 border-ink-black font-medium"
                  : "text-ink-muted hover:text-ink-black"
                  }`}
              >
                {item.code}. {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Full-screen Paper Broadsheet Directory Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-ink-primary text-paper-base px-6 sm:px-12 py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio directory"
        >
          <div className="flex items-center justify-between border-b border-paper-base/30 pb-4">
            <span className="text-pin text-paper-alt">
              INDEX · PRESS ESC TO CLOSE
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center gap-1.5 border border-paper-base px-3.5 py-1.5 text-pin text-paper-base hover:bg-paper-base hover:text-ink-primary transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-paper-base/30 my-auto max-w-6xl w-full mx-auto">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className="group flex flex-col justify-between border-r border-b border-paper-base/30 p-6 transition-colors hover:bg-paper-base hover:text-ink-primary"
              >
                <span className="text-pin opacity-70 mb-4">NO. {item.code}</span>
                <span className="font-display text-4xl uppercase tracking-tight leading-none">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-base/30 pt-4 text-pin text-paper-alt">
            <span>
              {siteConfig.owner.fullName} · {siteConfig.owner.experienceYears}
            </span>
            <div className="flex items-center gap-6">
              <a
                href={siteConfig.contact.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                GitHub
              </a>
              <a
                href={siteConfig.contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
              <a
                href={siteConfig.contact.resumePath}
                download
                className="hover:underline"
              >
                Resume PDF
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
