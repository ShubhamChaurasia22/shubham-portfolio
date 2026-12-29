"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/ui/SiteFooter";

const CHAPTERS = [
  {
    num: "01",
    period: "JAN 2022 to JUL 2024",
    company: "Merkle, A Dentsu Company",
    headline: "Learning to ship real commerce at speed.",
    stat: "40%",
    statLabel: "Perf Improvement",
    body: "Started building enterprise SFCC/SFRA and headless PWA Kit storefronts for Build-A-Bear, Wacky Willy, Fairliar, and G/FORE & Peter Millar. Delivered 3 end-to-end projects, roughly 55% of team tasks, voice search, and Taiwan single-page shipping. Picked up the High Climb Award in Q3 2023.",
    tags: ["Build-A-Bear", "Wacky Willy", "Fairliar", "G/FORE", "PWA Kit"],
    href: "/projects/build-a-bear",
  },
  {
    num: "02",
    period: "AUG 2024 to SEPT 2025",
    company: "HCL Tech",
    headline: "Leading teams, interviews & 12 enterprise sites.",
    stat: "14%",
    statLabel: "Monthly Revenue Lift",
    body: "Stepped into a Consultant and Frontend Lead role. Built Stanley Black & Decker eDealer from scratch, launched warranty and cart flyout modules driving a 14% monthly revenue lift across 12 sites, led Richemont storefront work, sat on the SFCC interview panel, and trained incoming developers.",
    tags: ["Stanley Black & Decker", "Richemont", "12 Sites", "Mentoring"],
    href: "/projects/stanley-black-and-decker",
  },
  {
    num: "03",
    period: "SEPT 2025 to PRESENT",
    company: "PopSockets",
    headline: "Conversion engineering at global scale.",
    stat: "9+",
    statLabel: "Core Modules Shipped",
    body: "Focused on high-intent discovery and conversion flows: Filter Flyout, Search Flyout, Bundle Journey, Build Your Kit, Product Set, Pre-Purchase & Post-Purchase Upsells, Product Recommendations, CYO, full Weglot localization, Page Designer modules, and Core Web Vitals.",
    tags: ["Filter Flyout", "Search Flyout", "Build Your Kit", "Upsells", "Weglot"],
    href: "/projects/popsockets",
  },
  {
    num: "04",
    period: "2025 to PRESENT",
    company: "PicSzn, Octo, BYOP & Open Corporate Skills",
    headline: "Founder mode: shipping my own products.",
    stat: "4K+",
    statLabel: "Active Users on PicSzn",
    body: "Built PicSzn (Next.js 15, Supabase, PostgreSQL, Gemini AI, GA4 & GSC API, zero-redeploy CMS) now serving 4K+ active users, Octo for interactive scheduling & Core HR, BYOP (Bring Your Own Pharmacy) in Public Beta, and Open Corporate Skills (51 read-only Agent Skills for Claude, Codex, Antigravity & Cursor).",
    tags: ["PicSzn", "Octo", "BYOP", "Open Corporate Skills", "Next.js 15", "Gemini AI"],
    href: "/projects/picszn",
  },
  {
    num: "05",
    period: "2026 · PUBLIC BETA",
    company: "BYOP (Bring Your Own Pharmacy)",
    headline: "Taking retail & hospital pharmacies online cleanly.",
    stat: "BETA",
    statLabel: "Pan-India Pharmacy SaaS",
    body: "Building BYOP (byop-beige.vercel.app), a Pan-India pharmacy website builder and counter QR compliance register for retail chemists and hospital pharmacies. Automates Form 20/21 drug license display, registered pharmacist verification, DPDP 2023 privacy, and Marg ERP / Busy / Tally stock & PTR-PTC sync.",
    tags: ["Form 20/21 QR", "Marg / Busy / Tally", "Pharmacist Verify", "DPDP 2023"],
    href: "/projects/byop",
  },
  {
    num: "06",
    period: "2026 · OPEN SOURCE",
    company: "Open Corporate Skills (Apache 2.0)",
    headline: "51 Agent Skills built for real corporate workflows.",
    stat: "51",
    statLabel: "Open-Source SKILL.md Modules",
    body: "Created Open Corporate Skills on GitHub for Claude, Codex, Antigravity, and Cursor. Strictly read-only by default with prompt-injection defense, parallel collection across Jira/GitHub/Slack/Email, cross-source deduplication, catch-up digests, and notice-period KT.",
    tags: ["SKILL.md", "Read-Only Default", "Prompt-Injection Safe", "Apache 2.0"],
    href: "/projects/open-corporate-skills",
  },
];

export default function StoryPage() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const track = trackRef.current;
        if (!track) return;
        const scrollDist = Math.max(0, track.scrollWidth - window.innerWidth);
        if (scrollDist <= 0) return;

        gsap.to(track, {
          x: -scrollDist,
          ease: "none",
          scrollTrigger: {
            trigger: wrapperRef.current,
            pin: true,
            scrub: 0.7,
            end: () => `+=${scrollDist}`,
            invalidateOnRefresh: true,
          },
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <main className="min-h-screen bg-paper-base">
      {/* Intro Header */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pt-10 pb-8 border-b-2 border-ink-primary">
        <p className="text-pin text-accent-press">SPECIAL EDITION / 2022 TO 2026</p>
        <div className="flex flex-wrap items-end justify-between gap-4 mt-2">
          <h1 className="font-display text-6xl sm:text-8xl uppercase leading-[0.86] text-ink-black">
            The Story
          </h1>
          <p className="text-pin text-ink-muted max-w-xs">
            SCROLL DOWN TO TURN PAGES HORIZONTALLY (DESKTOP) OR JUMP CHAPTERS BELOW (MOBILE)
          </p>
        </div>
      </section>

      {/* Mobile-only Sticky Chapter Jumper */}
      <nav
        aria-label="Story chapters"
        className="lg:hidden sticky top-14 z-30 flex items-center gap-2 overflow-x-auto border-b border-ink-primary bg-paper-base px-4 py-2.5"
      >
        {CHAPTERS.map((ch) => (
          <a
            key={ch.num}
            href={`#chapter-${ch.num}`}
            className="shrink-0 border border-ink-primary bg-paper-alt px-3 py-1 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
          >
            CH {ch.num} · {ch.stat}
          </a>
        ))}
      </nav>

      {/* Pinned Horizontal Broadsheet Track (desktop) / Vertical Stack (mobile) */}
      <div ref={wrapperRef} className="lg:overflow-hidden">
        <div
          ref={trackRef}
          className="flex flex-col lg:flex-row lg:w-max"
        >
          {CHAPTERS.map((ch) => (
            <article
              key={ch.num}
              id={`chapter-${ch.num}`}
              className="scroll-mt-28 w-full lg:w-[82vw] xl:w-[72vw] min-h-0 lg:min-h-[78vh] shrink-0 border-b lg:border-b-0 lg:border-r border-ink-primary p-5 sm:p-10 lg:p-16 flex flex-col justify-between gap-6 bg-paper-alt/60 odd:bg-paper-base"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-primary/30 pb-3 lg:pb-4">
                <span className="text-pin text-accent-press">CHAPTER {ch.num} / 06</span>
                <span className="text-pin text-ink-muted">{ch.period}</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 my-auto py-3 lg:py-8 items-center">
                <div className="lg:col-span-8 space-y-3 sm:space-y-4">
                  <p className="font-editorial italic text-lg sm:text-xl text-ink-muted">{ch.company}</p>
                  <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl uppercase leading-[0.92] text-ink-black">
                    {ch.headline}
                  </h2>
                  <p className="text-sm sm:text-base text-ink-primary leading-relaxed max-w-2xl">
                    {ch.body}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ch.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono uppercase border border-ink-primary px-2.5 py-1 bg-paper-base"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 border-2 border-ink-primary bg-ink-primary text-paper-base p-5 sm:p-8 text-center">
                  <p className="font-display text-5xl sm:text-7xl leading-none">{ch.stat}</p>
                  <p className="text-pin opacity-80 mt-2 sm:mt-3">{ch.statLabel}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-ink-primary/30 pt-4">
                <Link
                  href={ch.href}
                  className="inline-flex items-center gap-1.5 text-pin text-ink-primary hover:text-accent-press"
                >
                  Open Case Study <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {ch.num === "06" && (
                  <Link
                    href="/match"
                    className="bg-accent-press text-paper-base px-4 py-2 text-pin hover:bg-ink-primary transition-colors"
                  >
                    Test Your JD Fit
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
