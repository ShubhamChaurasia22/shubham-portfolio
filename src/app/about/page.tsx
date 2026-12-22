"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Award, Briefcase, FileDown, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { experiences, skillGroups, achievements } from "@/data/portfolio";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { DevStatsStrip } from "@/components/ui/DevStatsStrip";
import { GiscusGuestbook } from "@/components/ui/GiscusGuestbook";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-void-deep pt-28">
      <section className="mx-auto max-w-5xl px-6 pb-24 space-y-20">
        {/* Header with Editorial Portrait */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center border-b-2 border-ink-primary pb-12">
          <div className="md:col-span-4">
            <div className="paper-print-frame border-2 p-2">
              <div className="overflow-hidden aspect-square">
                <img
                  src="/images/shubham-profile.jpg"
                  alt={siteConfig.owner.fullName}
                  className="paper-print-img paper-portrait-crop h-full w-full"
                />
              </div>
            </div>
          </div>
          <div className="md:col-span-8 space-y-5">
            <p className="text-pin text-accent-press">NO. 02 · BIOGRAPHY &amp; ARCHIVE</p>
            <h1 className="text-brushed-chrome text-5xl sm:text-7xl leading-none">
              {siteConfig.owner.fullName}
            </h1>
            <p className="font-editorial text-lg sm:text-xl text-ink-primary leading-relaxed">
              {siteConfig.owner.bioShort}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={siteConfig.contact.resumePath}
                download
                className="inline-flex items-center gap-2 bg-ink-primary text-paper-base px-5 py-2.5 text-pin font-medium hover:bg-accent-press transition-colors"
              >
                <FileDown className="h-4 w-4" /> Download Resume PDF
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border border-ink-primary px-5 py-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors"
              >
                Get In Touch
              </Link>
            </div>
          </div>
        </div>

        {/* Career Timeline */}
        <div className="space-y-8">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-emerald-core" />
            <p className="text-pin text-emerald-core">EXPERIENCE TIMELINE (5 YEARS)</p>
          </div>

          <div className="relative border-l border-hairline pl-6 sm:pl-10 space-y-10">
            {experiences.map((exp, idx) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="relative surface-gunmetal p-6 sm:p-8 space-y-4"
              >
                <span
                  aria-hidden
                  className="absolute -left-[31px] sm:-left-[47px] top-8 h-3 w-3 rounded-full bg-emerald-core shadow-[0_0_12px_#19C971]"
                />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-display text-3xl sm:text-4xl uppercase text-chrome-hi">
                      {exp.company}
                    </h2>
                    <p className="text-pin text-amber-molten mt-1">{exp.role}</p>
                  </div>
                  <span className="text-pin text-chrome-lo">{exp.period}</span>
                </div>

                <p className="text-sm text-silver-body leading-relaxed">{exp.summary}</p>

                <ul className="space-y-2">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-silver-body">
                      <CheckCircle2 className="h-4 w-4 text-emerald-core shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {exp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-mono uppercase tracking-[0.1em] px-2.5 py-1 border border-hairline bg-void-mid text-chrome-hi"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Skills Matrix */}
        <div className="space-y-6">
          <p className="text-pin text-limb-cyan">CORE CAPABILITIES &amp; TOOLING</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {skillGroups.map((group) => (
              <div key={group.category} className="surface-gunmetal p-6 space-y-4">
                <h3 className="font-display text-2xl uppercase text-chrome-hi">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="text-[11px] font-mono tracking-[0.06em] px-2.5 py-1 bg-void-mid border border-hairline text-silver-body"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Dev Telemetry (GitHub Stats + Optional WakaTime) */}
        <DevStatsStrip />

        {/* Achievements */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-molten" />
            <p className="text-pin text-amber-molten">HONORS &amp; CERTIFICATIONS</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {achievements.map((a) => (
              <div key={a.title} className="surface-gunmetal p-6 space-y-2 border-amber-molten/30">
                <p className="text-pin text-amber-molten">{a.period}</p>
                <h3 className="font-display text-3xl uppercase text-chrome-hi">
                  {a.title}
                </h3>
                <p className="text-xs font-mono uppercase text-chrome-lo">{a.org}</p>
                <p className="text-sm text-silver-body pt-1">{a.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Optional GitHub Discussions Guestbook */}
        <GiscusGuestbook />
      </section>
      <SiteFooter />
    </main>
  );
}
