import type { ResumeProject } from "@/data/portfolio";

interface ProjectVisualProps {
  project: ResumeProject;
  className?: string;
  priority?: boolean;
}

const STAMPED_LOGO_SLUGS = new Set([
  "popsockets",
  "stanley-black-and-decker",
  "build-a-bear",
  "richemont",
  "wacky-willy",
  "picszn",
  "octo",
  "byop",
  "open-corporate-skills",
]);

export function ProjectVisual({
  project,
  className = "",
  priority = false,
}: ProjectVisualProps) {
  const isStampedLogo = STAMPED_LOGO_SLUGS.has(project.slug);

  if (project.image) {
    return (
      <div
        className={`paper-print-frame aspect-[3/2] flex items-center justify-center ${
          isStampedLogo ? "p-6 sm:p-8" : ""
        } ${className}`}
      >
        <img
          src={project.image}
          alt={`${project.name}: ${project.subtitle}`}
          width={600}
          height={400}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding={priority ? "sync" : "async"}
          className={
            isStampedLogo
              ? "paper-logo-stamp max-h-full max-w-full object-contain"
              : "paper-print-img h-full w-full object-cover group-hover:scale-[1.03]"
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`paper-print-frame aspect-[3/2] flex flex-col justify-between p-5 select-none ${className}`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
        <span>{project.clientOrOrg}</span>
        <span>{project.period}</span>
      </div>
      <div className="my-auto text-center px-2">
        {project.slug === "gfore-peter-millar" ? (
          <div className="space-y-1">
            <p className="font-display font-extrabold text-3xl sm:text-4xl tracking-[0.16em] text-ink-primary uppercase">
              G/FORE
            </p>
            <p className="text-[10px] font-mono text-ink-muted">&amp;</p>
            <p className="font-editorial font-semibold text-xl sm:text-2xl tracking-[0.12em] text-ink-primary uppercase">
              PETER MILLAR
            </p>
          </div>
        ) : (
          <p className="font-editorial italic font-bold text-3xl sm:text-4xl tracking-[0.14em] uppercase text-ink-primary group-hover:text-accent-press transition-colors">
            {project.name}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-ink-primary/25 pt-2 text-[9px] font-mono uppercase tracking-[0.14em] text-ink-muted">
        <span>{project.liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
        <span>{project.impactBadge ?? "SFCC"}</span>
      </div>
    </div>
  );
}
