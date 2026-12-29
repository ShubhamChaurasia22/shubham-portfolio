import Link from "next/link";
import { ArrowUpRight, ArrowRight, FileDown } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  enterpriseProjects,
  impactMetrics,
  personalProjects,
  projects,
} from "@/data/portfolio";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { CustomWidgets } from "@/components/ui/CustomWidgets";
import { SiteFooter } from "@/components/ui/SiteFooter";

export default function HomePage() {
  const picszn = personalProjects.find((p) => p.slug === "picszn")!;
  const octo = personalProjects.find((p) => p.slug === "octo")!;
  const byop = personalProjects.find((p) => p.slug === "byop")!;
  const corporateSkills = personalProjects.find((p) => p.slug === "open-corporate-skills")!;

  // Strictly project names only in homepage ticker
  const tickerProjects = projects.map((p) => p.name.toUpperCase());

  return (
    <main className="min-h-screen bg-paper-base text-ink-primary">
      {/* =========================================================
          1. BROADSHEET 3-COLUMN HERO (Miranda Paper Portfolio Style)
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pt-6 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-ink-primary bg-paper-alt">
          {/* Left Feature Card: Personal Build — PicSzn */}
          <article className="group lg:col-span-4 p-6 border-b lg:border-b-0 lg:border-r border-ink-primary flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <ProjectVisual project={picszn} priority />
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-editorial font-bold text-2xl tracking-tight">
                  {picszn.name}
                </span>
                <span className="stamp-pill bg-accent-press border-accent-press text-paper-base px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em]">
                  NEW
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-primary leading-relaxed line-clamp-3">
                {picszn.summary}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-ink-primary/30 pt-3">
              <Link
                href="/projects/picszn"
                className="text-pin text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
              >
                PicSzn Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={picszn.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pin text-ink-muted hover:text-ink-black inline-flex items-center gap-0.5"
              >
                Visit PicSzn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Center Statement Column */}
          <div className="lg:col-span-4 p-8 border-b lg:border-b-0 lg:border-r border-ink-primary flex flex-col items-center justify-center text-center gap-4 bg-paper-base">
            <p className="text-pin text-ink-muted">VOL. 05 · EDITION 2026</p>
            <p className="font-display text-5xl sm:text-6xl uppercase tracking-tight leading-[0.9] text-ink-black">
              Shipped Stuff.
            </p>
            <p className="font-editorial italic text-xl leading-snug text-ink-primary max-w-xs">
              5+ years of SFCC storefronts, Next.js apps, and a healthy dislike
              for slow loading spinners.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Link
                href="/projects"
                className="bg-ink-primary text-paper-base px-4 py-2 text-pin hover:bg-accent-press transition-colors"
              >
                Explore Projects
              </Link>
              <a
                href={siteConfig.contact.resumePath}
                download
                className="stamp-pill px-4 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors inline-flex items-center gap-1"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Resume PDF
              </a>
            </div>
          </div>

          {/* Right Feature Card: Personal Build — Octo */}
          <article className="group lg:col-span-4 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <ProjectVisual project={octo} priority />
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-editorial font-bold text-2xl tracking-tight">
                  {octo.name}
                </span>
                <span className="stamp-pill bg-ink-primary text-paper-base px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em]">
                  HR APP
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-primary leading-relaxed line-clamp-3">
                {octo.summary}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-ink-primary/30 pt-3">
              <Link
                href="/projects/octo"
                className="text-pin text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
              >
                Octo Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={octo.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pin text-ink-muted hover:text-ink-black inline-flex items-center gap-0.5"
              >
                Visit Octo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>

        {/* Giant Full-Width Broadsheet Masthead Banner */}
        <div className="mt-6 bg-ink-primary text-paper-base px-4 sm:px-8 py-6 sm:py-10 text-center overflow-hidden">
          <h1 className="font-display font-extrabold uppercase tracking-[-0.02em] leading-[0.82] text-[20vw] sm:text-[17vw] lg:text-[15.5vw] select-none">
            SHUBHAM
          </h1>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-paper-base/30 pt-3 text-pin text-paper-alt">
            <span>SFCC &amp; FULL-STACK ENGINEER</span>
            <span>POPSOCKETS · HCL TECH · MERKLE</span>
            <span>5+ YEARS EXPERIENCE</span>
          </div>
        </div>

        {/* Ongoing Public Beta & Open-Source Spotlight — BYOP & Open Corporate Skills */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 border border-ink-primary bg-paper-alt">
          <article className="group p-6 border-b lg:border-b-0 lg:border-r border-ink-primary flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <ProjectVisual project={byop} />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-pin text-accent-press">ONGOING BETA · PHARMACY SAAS</span>
                <span className="stamp-pill bg-ink-primary text-paper-base px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em]">
                  BETA V1
                </span>
              </div>
              <h2 className="font-editorial font-bold text-2xl sm:text-3xl text-ink-black">
                {byop.name}: {byop.subtitle}
              </h2>
              <p className="text-xs sm:text-sm text-ink-primary leading-relaxed line-clamp-3">
                {byop.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-primary/30 pt-3">
              <Link
                href="/projects/byop"
                className="text-pin text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
              >
                BYOP Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={byop.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pin text-ink-muted hover:text-ink-black inline-flex items-center gap-0.5"
              >
                Visit BYOP Beta <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="group p-6 flex flex-col justify-between gap-4 bg-paper-base">
            <div className="space-y-3">
              <ProjectVisual project={corporateSkills} />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-pin text-accent-press">OPEN SOURCE · AGENT SKILLS</span>
                <span className="stamp-pill bg-accent-press border-accent-press text-paper-base px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em]">
                  51 SKILLS
                </span>
              </div>
              <h2 className="font-editorial font-bold text-2xl sm:text-3xl text-ink-black">
                {corporateSkills.name}
              </h2>
              <p className="text-xs sm:text-sm text-ink-primary leading-relaxed line-clamp-3">
                {corporateSkills.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-primary/30 pt-3">
              <Link
                href="/projects/open-corporate-skills"
                className="text-pin text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
              >
                Skills Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={corporateSkills.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pin text-ink-muted hover:text-ink-black inline-flex items-center gap-0.5"
              >
                View on GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* =========================================================
          2. TICKER MARQUEE — PROJECT NAMES ONLY (SEAMLESS LOOP)
      ========================================================= */}
      <section
        aria-label="Featured projects marquee"
        className="border-y-2 border-ink-primary bg-paper-alt overflow-hidden py-3"
      >
        <div className="animate-marquee items-center font-display text-3xl sm:text-4xl uppercase tracking-wide text-ink-black">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex shrink-0 items-center gap-10 pr-10"
            >
              {tickerProjects.map((name) => (
                <span key={`${dup}-${name}`} className="inline-flex items-center gap-10 whitespace-nowrap">
                  <span>{name}</span>
                  <span aria-hidden className="h-2 w-2 rounded-full bg-accent-press shrink-0" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          3. KEY METRICS LEDGER
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-ink-primary">
          {impactMetrics.map((m) => (
            <div
              key={m.label}
              className="border-r border-b border-ink-primary p-6 sm:p-8 bg-paper-base"
            >
              <p className="font-display text-5xl sm:text-7xl leading-none text-ink-black">
                {m.value}
              </p>
              <p className="text-pin text-ink-primary mt-3">{m.label}</p>
              <p className="text-xs text-ink-muted mt-1">{m.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          4. EDITORIAL BIO WITH SHUBHAM'S PROFILE PHOTO
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-ink-primary bg-paper-alt">
          <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-ink-primary">
            <div className="paper-print-frame border-2 p-2">
              <div className="overflow-hidden aspect-square">
                <img
                  src="/images/shubham-profile.jpg"
                  alt={siteConfig.owner.fullName}
                  width={500}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  className="paper-print-img paper-portrait-crop h-full w-full"
                />
              </div>
            </div>
            <p className="text-pin text-ink-muted text-center mt-3">
              {siteConfig.owner.fullName.toUpperCase()} · {siteConfig.owner.location}
            </p>
          </div>
          <div className="lg:col-span-7 p-8 sm:p-10 space-y-6 flex flex-col justify-center">
            <p className="text-pin text-accent-press">DEV, BUILDER &amp; BUG HUNTER</p>
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.88] text-ink-black">
              Fast Pages.
              <br />
              Fewer Excuses.
            </h2>
            <p className="font-editorial text-lg sm:text-xl leading-relaxed text-ink-primary">
              <span
                aria-hidden="true"
                className="float-left font-display text-7xl leading-[0.78] pr-3 pt-1 text-ink-black"
              >
                I
              </span>
              <span className="sr-only">I </span>
              {siteConfig.owner.bioShort.replace(/^I /, "")}
            </p>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed border-l-2 border-ink-primary pl-4">
              {siteConfig.owner.philosophy}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/about"
                className="bg-ink-primary text-paper-base px-5 py-2.5 text-pin hover:bg-accent-press transition-colors inline-flex items-center gap-2"
              >
                Read Complete Resume Archive <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="border border-ink-primary px-5 py-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
              >
                Let&apos;s Connect
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. ENTERPRISE STOREFRONTS (Resume Projects Only + Images)
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-4">
          <div>
            <p className="text-pin text-ink-muted">RESUME ARCHIVE (2022 to 2026)</p>
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-none text-ink-black mt-1">
              Enterprise Storefronts
            </h2>
          </div>
          <Link
            href="/projects"
            className="text-pin text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
          >
            View All {projects.length} Projects <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="border-t border-l border-ink-primary grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {enterpriseProjects.map((proj) => (
            <article
              key={proj.slug}
              className="group border-r border-b border-ink-primary p-5 bg-paper-base flex flex-col justify-between gap-4 hover:bg-paper-alt transition-colors"
            >
              <div className="space-y-3">
                <Link href={`/projects/${proj.slug}`} className="block">
                  <ProjectVisual project={proj} />
                </Link>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                    {proj.clientOrOrg}
                  </span>
                  {proj.impactBadge && (
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 border border-ink-primary text-ink-primary">
                      {proj.impactBadge}
                    </span>
                  )}
                </div>
                <Link href={`/projects/${proj.slug}`}>
                  <h3 className="font-editorial font-bold text-2xl sm:text-3xl leading-tight text-ink-primary group-hover:text-accent-press transition-colors">
                    {proj.name}
                  </h3>
                </Link>
                <p className="text-xs text-ink-muted leading-relaxed line-clamp-3">
                  {proj.summary}
                </p>
              </div>
              <div className="flex items-center justify-between text-pin pt-3 border-t border-ink-primary/25">
                <Link
                  href={`/projects/${proj.slug}`}
                  aria-label={`Read Case Study: ${proj.name}`}
                  className="text-ink-primary hover:text-accent-press inline-flex items-center gap-1"
                >
                  Read Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={proj.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Visit ${proj.name}`}
                  className="text-ink-muted hover:text-ink-black inline-flex items-center gap-0.5"
                >
                  Visit {proj.name} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =========================================================
          6. FOCUSED PRIMARY PORTALS (Projects / About / Contact)
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-ink-primary">
          <Link
            href="/projects"
            className="border-r border-b border-ink-primary p-8 bg-paper-alt hover:bg-ink-primary hover:text-paper-base transition-colors space-y-2"
          >
            <p className="text-pin opacity-70">NO. 01</p>
            <h3 className="font-display text-4xl uppercase">All Projects</h3>
            <p className="text-sm opacity-80">
              Octo, PicSzn &amp; all 7 enterprise SFCC storefronts with live links.
            </p>
          </Link>
          <Link
            href="/about"
            className="border-r border-b border-ink-primary p-8 bg-paper-alt hover:bg-ink-primary hover:text-paper-base transition-colors space-y-2"
          >
            <p className="text-pin opacity-70">NO. 02</p>
            <h3 className="font-display text-4xl uppercase">Full Resume &amp; About</h3>
            <p className="text-sm opacity-80">
              Merkle → HCL Tech → PopSockets, skills, High Climb Award &amp; cert.
            </p>
          </Link>
          <Link
            href="/contact"
            className="border-r border-b border-ink-primary p-8 bg-accent-press text-paper-base hover:bg-ink-primary transition-colors space-y-2"
          >
            <p className="text-pin text-paper-base">NO. 03</p>
            <h3 className="font-display text-4xl uppercase">Say Hello</h3>
            <p className="text-sm text-paper-base">
              {siteConfig.contact.email} · {siteConfig.contact.phone}
            </p>
          </Link>
        </div>
      </section>

      <CustomWidgets placement="home_bottom" />

      <SiteFooter />
    </main>
  );
}
