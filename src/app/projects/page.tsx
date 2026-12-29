"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Building2, BarChart3, Layers, ExternalLink, GitBranch } from "lucide-react";
import {
  enterpriseProjects,
  personalProjects,
  type ProjectCategory,
  type ResumeProject,
} from "@/data/portfolio";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { SiteFooter } from "@/components/ui/SiteFooter";

const FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All Work" },
  { id: "personal", label: "Personal (PicSzn · Octo)" },
  { id: "sfcc", label: "SFCC / Enterprise" },
  { id: "ai", label: "AI Platforms" },
  { id: "fullstack", label: "Full-Stack" },
];

const BAR_COLOR: Record<string, string> = {
  emerald: "bg-emerald-core",
  cyan: "bg-limb-cyan",
  amber: "bg-amber-molten",
  chrome: "bg-chrome-hi",
};

function PersonalProjectCard({ project, idx }: { project: ResumeProject; idx: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: idx * 0.06 }}
      className="surface-gunmetal p-7 sm:p-8 flex flex-col justify-between gap-6 border-emerald-core/30 hover:border-emerald-core transition-all"
    >
      <div className="space-y-4">
        <ProjectVisual project={project} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-pin text-emerald-core inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> {project.clientOrOrg} · {project.period}
          </span>
          {project.impactBadge && (
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] px-2.5 py-0.5 border border-amber-molten/50 text-amber-molten">
              {project.impactBadge}
            </span>
          )}
        </div>

        <div>
          <h3 className="font-display text-4xl sm:text-5xl uppercase text-chrome-hi leading-none">
            {project.name}
          </h3>
          <p className="text-xs font-mono uppercase tracking-[0.12em] text-limb-cyan mt-1.5">
            {project.subtitle}
          </p>
        </div>

        <p className="text-sm text-silver-body leading-relaxed">{project.summary}</p>

        {/* Visual Capability Chart */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="bg-void-deep/70 border border-hairline p-4 space-y-3">
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-chrome-lo inline-flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-emerald-core" />
              Architecture &amp; Capability Breakdown
            </p>
            <div className="space-y-2.5">
              {project.metrics.map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-silver-body">{m.label}</span>
                    <span className="text-chrome-hi">{m.display}</span>
                  </div>
                  <div className="h-1.5 w-full bg-void-mid overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${m.value}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className={`h-full ${BAR_COLOR[m.tone] ?? "bg-emerald-core"}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feature Chips */}
        {project.features && project.features.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-chrome-lo inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-limb-cyan" /> Key Features Built
            </p>
            <div className="flex flex-wrap gap-1.5">
              {project.features.map((feat) => (
                <span
                  key={feat}
                  className="text-[10px] font-mono uppercase tracking-[0.06em] px-2.5 py-1 bg-void-mid border border-hairline text-chrome-hi"
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
        <div className="flex flex-wrap items-center gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target={project.liveUrl.startsWith("http") ? "_blank" : undefined}
              rel={project.liveUrl.startsWith("http") ? "noreferrer" : undefined}
              className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-amber-molten hover:text-chrome-hi transition-colors"
            >
              Live <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-limb-cyan hover:text-chrome-hi transition-colors"
            >
              Code <GitBranch className="h-3 w-3" />
            </a>
          )}
        </div>
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-pin text-emerald-core hover:text-chrome-hi transition-colors"
        >
          Full Case Study <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}

function ProjectsContent() {
  const searchParams = useSearchParams();
  const initialCat = (searchParams.get("category") as ProjectCategory) || "all";
  const [category, setCategory] = useState<ProjectCategory>(
    FILTERS.some((f) => f.id === initialCat) ? initialCat : "all"
  );
  const [personalLimit, setPersonalLimit] = useState(4);
  const [enterpriseLimit, setEnterpriseLimit] = useState(4);

  const showPersonal = useMemo(() => {
    if (category === "all" || category === "personal") return personalProjects;
    if (category === "ai" || category === "fullstack" || category === "webgl") {
      return personalProjects.filter((p) => p.category === category);
    }
    return [];
  }, [category]);

  const showEnterprise = useMemo(() => {
    if (category === "all" || category === "sfcc") return enterpriseProjects;
    return [];
  }, [category]);

  return (
    <main className="min-h-screen bg-void-deep pt-28">
      <section className="mx-auto max-w-6xl px-6 pb-24 space-y-16">
        <div className="space-y-4">
          <p className="text-pin text-emerald-core">SECTOR 01 · COMPLETE PROJECT ARCHIVE</p>
          <h1 className="text-brushed-chrome text-5xl sm:text-7xl leading-none">
            Personal Builds &amp; Enterprise Work
          </h1>
          <p className="max-w-3xl text-silver-body text-sm sm:text-base leading-relaxed">
            Every shipped build from my work history, split into{" "}
            <strong className="text-chrome-hi">Personal Builds</strong> (PicSzn, Octo, BYOP, and
            Open Corporate Skills)
            and <strong className="text-chrome-hi">Client Storefronts</strong> (PopSockets,
            Stanley Black &amp; Decker, Richemont, Build-A-Bear, Wacky Willy, Fairliar,
            and G/FORE &amp; Peter Millar).
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2 border-y border-hairline py-4">
          {FILTERS.map((filter) => {
            const active = category === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setCategory(filter.id);
                  setPersonalLimit(4);
                  setEnterpriseLimit(4);
                }}
                className={`text-pin px-4 py-2 transition-colors cursor-pointer border ${
                  active
                    ? "bg-emerald-core text-void-deep border-emerald-core font-medium"
                    : "border-hairline text-silver-body hover:border-emerald-core/50 hover:text-chrome-hi"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Section A — Personal Flagship Projects with Charts */}
        {showPersonal.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-emerald-core" />
              <p className="text-pin text-emerald-core">
                PERSONAL &amp; FLAGSHIP BUILDS ({showPersonal.length})
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {showPersonal.slice(0, personalLimit).map((proj, idx) => (
                <PersonalProjectCard key={proj.slug} project={proj} idx={idx} />
              ))}
            </div>
            {showPersonal.length > personalLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setPersonalLimit((n) => n + 4)}
                  className="border border-ink-primary bg-paper-alt px-5 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
                >
                  Load More Personal Builds ({showPersonal.length - personalLimit} remaining)
                </button>
              </div>
            )}
          </div>
        )}

        {/* Section B — Enterprise & Client SFCC Storefronts */}
        {showEnterprise.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-4 w-4 text-amber-molten" />
              <p className="text-pin text-amber-molten">
                ENTERPRISE &amp; CLIENT STOREFRONTS ({showEnterprise.length})
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {showEnterprise.slice(0, enterpriseLimit).map((proj, idx) => (
                <motion.div
                  key={proj.slug}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                >
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="group flex h-full flex-col justify-between surface-gunmetal p-6 hover:border-amber-molten transition-all"
                  >
                    <div className="space-y-3">
                      <ProjectVisual project={proj} />
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-pin text-amber-molten">
                          {proj.clientOrOrg} · {proj.period}
                        </span>
                        {proj.impactBadge && (
                          <span className="text-[10px] font-mono uppercase tracking-[0.12em] px-2 py-0.5 border border-emerald-core/40 text-emerald-core">
                            {proj.impactBadge}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-4xl uppercase text-chrome-hi group-hover:text-amber-molten transition-colors">
                        {proj.name}
                      </h2>
                      <p className="text-xs font-mono uppercase tracking-[0.1em] text-chrome-lo">
                        {proj.subtitle}
                      </p>
                      <p className="text-sm text-silver-body leading-relaxed pt-1">
                        {proj.summary}
                      </p>
                      {proj.features && proj.features.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {proj.features.slice(0, 8).map((feat) => (
                            <span
                              key={feat}
                              className="text-[10px] font-mono px-2 py-0.5 bg-void-mid border border-hairline text-silver-body"
                            >
                              {feat}
                            </span>
                          ))}
                          {proj.features.length > 8 && (
                            <span className="text-[10px] font-mono px-2 py-0.5 text-emerald-core">
                              +{proj.features.length - 8} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 border-t border-hairline pt-4 flex items-center justify-between gap-4">
                      <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-chrome-lo">
                        {proj.liveUrl ? `${proj.liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} · ` : ""}
                        {proj.stack.slice(0, 3).join(" · ")}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-amber-molten transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            {showEnterprise.length > enterpriseLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setEnterpriseLimit((n) => n + 4)}
                  className="border border-ink-primary bg-paper-alt px-5 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
                >
                  Load More Storefronts ({showEnterprise.length - enterpriseLimit} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-void-deep text-pin text-emerald-core">
          LOADING PROJECTS...
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
