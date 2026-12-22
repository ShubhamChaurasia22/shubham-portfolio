import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { projects as staticProjects, type ResumeProject } from "@/data/portfolio";

export interface PortfolioWidget {
  id: string;
  title: string;
  subtitle?: string | null;
  stat_value?: string | null;
  body?: string | null;
  cta_label?: string | null;
  cta_href?: string | null;
  placement: "home_top" | "home_bottom" | "projects" | "about";
  visible: boolean;
  sort_order: number;
}

export interface SiteProfileSettings {
  bio?: string;
  philosophy?: string;
  availability?: string;
  location?: string;
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  profilePhotoUrl?: string;
  resumeUrl?: string;
}

export function mapDbProjectToResumeProject(row: Record<string, unknown>): ResumeProject {
  return {
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    subtitle: String(row.subtitle ?? ""),
    ownership: (row.ownership === "personal" ? "personal" : "enterprise"),
    category: (["sfcc", "fullstack", "ai", "webgl"].includes(String(row.category))
      ? String(row.category)
      : "sfcc") as ResumeProject["category"],
    clientOrOrg: String(row.client_or_org ?? ""),
    period: String(row.period ?? ""),
    role: String(row.role ?? ""),
    impactBadge: row.impact_badge ? String(row.impact_badge) : undefined,
    image: row.image ? String(row.image) : undefined,
    summary: String(row.summary ?? ""),
    challenge: String(row.challenge ?? ""),
    solution: String(row.solution ?? ""),
    highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
    features: Array.isArray(row.features) ? row.features.map(String) : [],
    metrics: Array.isArray(row.metrics) ? (row.metrics as ResumeProject["metrics"]) : undefined,
    stack: Array.isArray(row.stack) ? row.stack.map(String) : [],
    featured: Boolean(row.featured),
    accent: "emerald",
    liveUrl: String(row.live_url ?? ""),
    repoUrl: row.repo_url ? String(row.repo_url) : undefined,
  };
}

export function mapResumeProjectToDb(project: ResumeProject, sortOrder = 10) {
  return {
    slug: project.slug,
    name: project.name,
    subtitle: project.subtitle,
    ownership: project.ownership,
    category: project.category,
    client_or_org: project.clientOrOrg,
    period: project.period,
    role: project.role,
    impact_badge: project.impactBadge ?? null,
    image: project.image ?? null,
    summary: project.summary,
    challenge: project.challenge,
    solution: project.solution,
    highlights: project.highlights,
    features: project.features ?? [],
    metrics: project.metrics ?? [],
    stack: project.stack,
    live_url: project.liveUrl,
    repo_url: project.repoUrl ?? null,
    featured: project.featured,
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
  };
}

export async function fetchLiveWidgets(
  placement: PortfolioWidget["placement"]
): Promise<PortfolioWidget[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("widgets")
    .select("*")
    .eq("placement", placement)
    .eq("visible", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return data as PortfolioWidget[];
}

export async function fetchLiveProjectsOrFallback(): Promise<ResumeProject[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) return staticProjects;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return staticProjects;
  return data.map((row) => mapDbProjectToResumeProject(row as Record<string, unknown>));
}
