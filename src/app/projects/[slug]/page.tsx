import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, BarChart3, Layers, ExternalLink, GitBranch } from "lucide-react";
import { getProjectBySlug, projects } from "@/data/portfolio";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { CaseStudyReadingBar } from "@/components/ui/CaseStudyReadingBar";
import { CaseStudyActions } from "@/components/ui/CaseStudyActions";
import { PerformanceSimulator } from "@/components/projects/PerformanceSimulator";
import { SiteFooter } from "@/components/ui/SiteFooter";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  const ogUrl = `/api/og?title=${encodeURIComponent(project.name)}&subtitle=${encodeURIComponent(
    project.subtitle
  )}`;

  return {
    title: `${project.name}: ${project.subtitle}`,
    description: project.summary,
    keywords: [project.name, project.clientOrOrg, ...project.stack],
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} | Shubham Chaurasia`,
      description: project.summary,
      type: "article",
      images: [{ url: ogUrl, width: 1200, height: 630, alt: project.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} | Shubham Chaurasia`,
      description: project.summary,
      images: [ogUrl],
    },
  };
}

const BAR_COLOR: Record<string, string> = {
  emerald: "bg-emerald-core",
  cyan: "bg-limb-cyan",
  amber: "bg-amber-molten",
  chrome: "bg-chrome-hi",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const currentIdx = projects.findIndex((p) => p.slug === slug);
  const nextProject = projects[(currentIdx + 1) % projects.length];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${baseUrl}/projects` },
          {
            "@type": "ListItem",
            position: 3,
            name: project.name,
            item: `${baseUrl}/projects/${project.slug}`,
          },
        ],
      },
      {
        "@type": "CreativeWork",
        name: project.name,
        headline: project.subtitle,
        description: project.summary,
        author: { "@type": "Person", name: "Shubham Chaurasia", url: baseUrl },
        url: `${baseUrl}/projects/${project.slug}`,
        sameAs: project.liveUrl || undefined,
        keywords: project.stack.join(", "),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-void-deep pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />
      <article className="mx-auto max-w-4xl px-6 pb-24 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-pin text-silver-body hover:text-emerald-core transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Projects
          </Link>
          <CaseStudyReadingBar />
        </div>

        <header className="space-y-4 border-b border-hairline pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-pin text-emerald-core">
              {project.ownership === "personal" ? "PERSONAL BUILD" : "ENTERPRISE WORK"} ·{" "}
              {project.clientOrOrg} · {project.period}
            </span>
            {project.impactBadge && (
              <span className="text-[10px] font-mono uppercase tracking-[0.12em] px-2.5 py-0.5 border border-amber-molten/50 text-amber-molten">
                {project.impactBadge}
              </span>
            )}
          </div>
          <h1 className="text-brushed-chrome text-5xl sm:text-7xl leading-none">
            {project.name}
          </h1>
          <p className="text-base sm:text-lg text-silver-body">{project.subtitle}</p>
          <p className="text-pin text-chrome-lo pt-1">ROLE: {project.role}</p>

          {(project.liveUrl || project.repoUrl) && (
            <div className="flex flex-wrap gap-3 pt-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target={project.liveUrl.startsWith("http") ? "_blank" : undefined}
                  rel={project.liveUrl.startsWith("http") ? "noreferrer" : undefined}
                  className="inline-flex items-center gap-2 bg-emerald-core text-void-deep px-4 py-2 text-pin font-medium hover:bg-chrome-hi transition-colors"
                >
                  Visit Live Site <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 surface-gunmetal px-4 py-2 text-pin text-limb-cyan hover:border-limb-cyan transition-colors"
                >
                  <GitBranch className="h-3.5 w-3.5" /> View Code / GitHub
                </a>
              )}
            </div>
          )}
        </header>

        <CaseStudyActions
          name={project.name}
          subtitle={project.subtitle}
          role={project.role}
          period={project.period}
          clientOrOrg={project.clientOrOrg}
          summary={project.summary}
          challenge={project.challenge}
          solution={project.solution}
          stack={project.stack}
          liveUrl={project.liveUrl}
          slug={project.slug}
        />

        <ProjectVisual project={project} className="border-2" />

        {/* Visual Capability / Architecture Chart */}
        {project.metrics && project.metrics.length > 0 && (
          <section className="surface-gunmetal p-6 sm:p-7 space-y-4">
            <p className="text-pin text-emerald-core inline-flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> ARCHITECTURE &amp; CAPABILITY METRICS
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {project.metrics.map((m) => (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-silver-body">{m.label}</span>
                    <span className="text-chrome-hi">{m.display}</span>
                  </div>
                  <div className="h-2 w-full bg-void-deep overflow-hidden border border-hairline">
                    <div
                      className={`h-full ${BAR_COLOR[m.tone] ?? "bg-emerald-core"}`}
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="surface-gunmetal p-6 space-y-2">
            <p className="text-pin text-amber-molten">01 · THE CHALLENGE</p>
            <p className="text-sm text-silver-body leading-relaxed">{project.challenge}</p>
          </div>
          <div className="surface-gunmetal p-6 space-y-2">
            <p className="text-pin text-emerald-core">02 · THE SOLUTION</p>
            <p className="text-sm text-silver-body leading-relaxed">{project.solution}</p>
          </div>
        </section>

        <PerformanceSimulator projectName={project.name} category={project.category} />

        {/* Complete Feature List (e.g. PopSockets flyouts/upsells, Octo timelines, PicSzn CMS) */}
        {project.features && project.features.length > 0 && (
          <section className="space-y-4">
            <p className="text-pin text-limb-cyan inline-flex items-center gap-2">
              <Layers className="h-4 w-4" /> 03 · ALL MODULES &amp; FEATURES BUILT ({project.features.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {project.features.map((feat) => (
                <div
                  key={feat}
                  className="surface-gunmetal px-4 py-3 text-xs font-mono uppercase tracking-[0.08em] text-chrome-hi border-hairline"
                >
                  {feat}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <p className="text-pin text-emerald-core">04 · ENGINEERING HIGHLIGHTS</p>
          <ul className="space-y-3">
            {project.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-3 surface-gunmetal p-4 text-sm text-silver-body"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-core shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <p className="text-pin text-chrome-lo">05 · TECH STACK</p>
          <div className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="text-xs font-mono uppercase tracking-[0.1em] px-3 py-1.5 border border-hairline bg-void-mid text-chrome-hi"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        <div className="border-t border-hairline pt-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/contact"
            className="text-pin text-amber-molten hover:text-chrome-hi transition-colors"
          >
            Want a similar build? Signal me →
          </Link>
          <Link
            href={`/projects/${nextProject.slug}`}
            className="inline-flex items-center gap-2 surface-gunmetal px-5 py-3 text-pin text-chrome-hi hover:border-emerald-core transition-colors"
          >
            Next: {nextProject.name} <ArrowRight className="h-3.5 w-3.5 text-emerald-core" />
          </Link>
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}
