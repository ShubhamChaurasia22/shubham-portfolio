"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  LogOut,
  BarChart3,
  Briefcase,
  FolderKanban,
  LayoutGrid,
  FileUp,
  Settings,
  Inbox,
  Plus,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Timer,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  mapDbProjectToResumeProject,
  mapResumeProjectToDb,
  type PortfolioWidget,
} from "@/lib/cms";
import { siteConfig } from "@/config/site";
import { projects as staticProjects, type ResumeProject } from "@/data/portfolio";
import { JobRadarTab } from "@/components/battleworld/JobRadarTab";
import type { IdeaPost, IdeaTag } from "@/data/ideas";
import { SiteFooter } from "@/components/ui/SiteFooter";

type TabId = "overview" | "jobs" | "projects" | "widgets" | "media" | "content" | "leads";

interface VisitorRow {
  id: string;
  visitor_key: string;
  visit_count: number;
  last_path: string;
  device_hint: string | null;
  country: string | null;
  last_seen: string;
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
}

interface CollabRow {
  id: string;
  name: string;
  contact_link: string;
  message: string;
  created_at: string;
}

const OWNER_EMAIL = "shubhamchaurasia@zohomail.in";
const SESSION_WINDOW_MS = 15 * 60 * 1000; // 15 minutes strictly

const BLANK_PROJECT: ResumeProject = {
  slug: "",
  name: "",
  subtitle: "",
  ownership: "personal",
  category: "fullstack",
  clientOrOrg: "",
  period: "2026",
  role: "",
  impactBadge: "",
  image: "",
  summary: "",
  challenge: "",
  solution: "",
  highlights: [],
  features: [],
  stack: [],
  featured: false,
  accent: "emerald",
  liveUrl: "",
  repoUrl: "",
};

function SessionCountdown({
  initialMs,
  onExpire,
}: {
  initialMs: number;
  onExpire: () => void;
}) {
  const [msLeft, setMsLeft] = useState(initialMs);

  useEffect(() => {
    const sync = () => {
      const exp = Number(window.localStorage.getItem("bw_session_exp") || 0);
      const left = exp - Date.now();
      if (left <= 0) {
        onExpire();
      } else if (!document.hidden) {
        setMsLeft(left);
      }
    };

    const timer = window.setInterval(sync, 15000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [onExpire]);

  const mins = Math.max(1, Math.ceil(msLeft / 60000));
  return (
    <span className="inline-flex items-center gap-1.5 border border-ink-primary bg-paper-alt px-3 py-2 text-pin text-accent-press">
      <Timer className="h-3.5 w-3.5" /> ~{mins} MIN LEFT
    </span>
  );
}

export default function BattleworldDashboardPage() {
  const router = useRouter();
  const [authState, setAuthState] = useState<"checking" | "authorized" | "denied">("checking");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [msRemaining, setMsRemaining] = useState<number>(SESSION_WINDOW_MS);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live Supabase Data
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [visitorPage, setVisitorPage] = useState(1);
  const [dbProjects, setDbProjects] = useState<ResumeProject[]>([]);
  const [widgets, setWidgets] = useState<PortfolioWidget[]>([]);
  const [posts, setPosts] = useState<IdeaPost[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [collabs, setCollabs] = useState<CollabRow[]>([]);
  const [mediaFiles, setMediaFiles] = useState<{ name: string; url: string }[]>([]);

  // Project Editor
  const [editProj, setEditProj] = useState<ResumeProject>(BLANK_PROJECT);
  const [projFeaturesText, setProjFeaturesText] = useState("");
  const [projHighlightsText, setProjHighlightsText] = useState("");
  const [projStackText, setProjStackText] = useState("");

  // Widget Form
  const [wTitle, setWTitle] = useState("");
  const [wSubtitle, setWSubtitle] = useState("");
  const [wStat, setWStat] = useState("");
  const [wBody, setWBody] = useState("");
  const [wCtaLabel, setWCtaLabel] = useState("");
  const [wCtaHref, setWCtaHref] = useState("");
  const [wPlacement, setWPlacement] =
    useState<PortfolioWidget["placement"]>("home_bottom");

  // Site Settings & Email
  const [resumeUrl, setResumeUrl] = useState(siteConfig.contact.resumePath);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("/images/shubham-profile.jpg");
  const [heroBio, setHeroBio] = useState(siteConfig.owner.bioShort);
  const [philosophy, setPhilosophy] = useState(siteConfig.owner.philosophy);
  const [availability, setAvailability] = useState(siteConfig.owner.availability);
  const [contactEmail, setContactEmail] = useState(siteConfig.contact.email);
  const [contactPhone, setContactPhone] = useState(siteConfig.contact.phone);
  const [linkedinUrl, setLinkedinUrl] = useState(siteConfig.contact.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(siteConfig.contact.githubUrl);

  // Blog / Idea form
  const [postTitle, setPostTitle] = useState("");
  const [postTag, setPostTag] = useState<IdeaTag>("BUILDING NOW");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");

  const [uploading, setUploading] = useState(false);

  const flash = (ok: string | null, err: string | null = null) => {
    setStatusMsg(ok);
    setErrorMsg(err);
  };

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const supabase = getSupabaseClient();
    const token = supabase
      ? (await supabase.auth.getSession()).data.session?.access_token
      : undefined;
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const callBattleworldApi = async (payload: Record<string, unknown>) => {
    const authHeaders = await getAuthHeaders();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...authHeaders,
    };

    const res = await fetch("/api/battleworld", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  };

  const loadAdminData = async () => {
    const json = await callBattleworldApi({ action: "load_all" });
    if (!json?.ok) return;

    if (json.visitors) setVisitors(json.visitors as VisitorRow[]);
    if (json.projects) {
      setDbProjects(
        (json.projects as Record<string, unknown>[]).map((r) =>
          mapDbProjectToResumeProject(r)
        )
      );
    }
    if (json.widgets) setWidgets(json.widgets as PortfolioWidget[]);
    if (json.posts) setPosts(json.posts as IdeaPost[]);
    if (json.inquiries) setInquiries(json.inquiries as InquiryRow[]);
    if (json.collabs) setCollabs(json.collabs as CollabRow[]);

    if (json.settings) {
      for (const row of json.settings as { key: string; value: Record<string, string> }[]) {
        if (row.key === "resume" && row.value?.url) setResumeUrl(row.value.url);
        if (row.key === "profile" && row.value) {
          if (row.value.bio) setHeroBio(row.value.bio);
          if (row.value.philosophy) setPhilosophy(row.value.philosophy);
          if (row.value.availability) setAvailability(row.value.availability);
          if (row.value.email) setContactEmail(row.value.email);
          if (row.value.phone) setContactPhone(row.value.phone);
          if (row.value.linkedinUrl) setLinkedinUrl(row.value.linkedinUrl);
          if (row.value.githubUrl) setGithubUrl(row.value.githubUrl);
          if (row.value.profilePhotoUrl) setProfilePhotoUrl(row.value.profilePhotoUrl);
        }
      }
    }

    if (json.mediaFiles) setMediaFiles(json.mediaFiles);
  };

  // Properly handle BOTH PKCE (?code=...) AND Implicit (#access_token=...) magic-link callbacks!
  useEffect(() => {
    // Safe localhost-only development preview (strictly disabled in production builds!)
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
      window.localStorage.getItem("bw_dev_preview") === "1"
    ) {
      let exp = Number(window.localStorage.getItem("bw_session_exp") || 0);
      if (!exp || Date.now() >= exp) {
        exp = Date.now() + SESSION_WINDOW_MS;
        window.localStorage.setItem("bw_session_exp", String(exp));
      }
      setSessionEmail(`${OWNER_EMAIL} (DEV PREVIEW)`);
      setMsRemaining(exp - Date.now());
      setAuthState("authorized");
      loadAdminData();
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured) {
      router.replace("/secret-war");
      return;
    }

    let cancelled = false;

    const finalizeSession = async (email: string | undefined, isFreshCallback: boolean) => {
      if (cancelled) return;
      const normalized = email?.toLowerCase();

      if (!normalized || normalized !== OWNER_EMAIL) {
        if (email) await supabase.auth.signOut();
        window.localStorage.removeItem("bw_session_exp");
        setAuthState("denied");
        router.replace("/secret-war");
        return;
      }

      let exp = Number(window.localStorage.getItem("bw_session_exp") || 0);
      if (isFreshCallback || !exp) {
        exp = Date.now() + SESSION_WINDOW_MS;
        window.localStorage.setItem("bw_session_exp", String(exp));
      }

      if (Date.now() >= exp) {
        await supabase.auth.signOut();
        window.localStorage.removeItem("bw_session_exp");
        router.replace("/secret-war");
        return;
      }

      setSessionEmail(normalized);
      setMsRemaining(exp - Date.now());
      setAuthState("authorized");
      loadAdminData();
    };

    const init = async () => {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      const hash = window.location.hash;
      const hasHashToken = hash.includes("access_token=");

      // 1. Exchange PKCE ?code= if present
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        window.history.replaceState({}, "", "/battleworld");
        if (!error && data.session?.user?.email) {
          await finalizeSession(data.session.user.email, true);
          return;
        }
      }

      // 2. If implicit #access_token= hash is present, set session explicitly
      if (hasHashToken) {
        const params = new URLSearchParams(hash.replace(/^#/, ""));
        const access_token = params.get("access_token");
        const refresh_token = params.get("refresh_token");
        window.history.replaceState({}, "", "/battleworld");
        if (access_token && refresh_token) {
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (!error && data.session?.user?.email) {
            await finalizeSession(data.session.user.email, true);
            return;
          }
        }
      }

      // 3. Otherwise check existing active session
      const { data } = await supabase.auth.getSession();
      await finalizeSession(data.session?.user?.email, false);
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Auto-sign-out callback used by isolated SessionCountdown
  const handleAutoExpire = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    window.localStorage.removeItem("bw_session_exp");
    router.replace("/secret-war");
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    window.localStorage.removeItem("bw_session_exp");
    window.localStorage.removeItem("bw_dev_preview");
    router.replace("/secret-war");
  };

  const handleSeedProjects = async () => {
    const rows = staticProjects.map((p, idx) => mapResumeProjectToDb(p, (idx + 1) * 10));
    const res = await callBattleworldApi({ action: "seed_projects", rows });
    if (!res?.ok) {
      flash(null, `Sync failed: ${res?.error || "Unknown error"}`);
    } else {
      flash("All 9 resume projects synced to Supabase!");
      loadAdminData();
    }
  };

  const selectProjectForEdit = (p: ResumeProject) => {
    setEditProj(p);
    setProjFeaturesText((p.features ?? []).join(", "));
    setProjHighlightsText((p.highlights ?? []).join("\n"));
    setProjStackText((p.stack ?? []).join(", "));
    flash(null, null);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const slug = (
      editProj.slug.trim() || editProj.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    ).replace(/^-|-$/g, "");
    if (!slug) {
      flash(null, "Project slug or name is required.");
      return;
    }

    const payload = mapResumeProjectToDb(
      {
        ...editProj,
        slug,
        features: projFeaturesText.split(",").map((s) => s.trim()).filter(Boolean),
        highlights: projHighlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
        stack: projStackText.split(",").map((s) => s.trim()).filter(Boolean),
      },
      10
    );

    const res = await callBattleworldApi({ action: "save_project", row: payload });
    if (!res?.ok) {
      flash(null, res?.error || "Save failed");
    } else {
      flash(`Project "${editProj.name}" saved to Supabase!`);
      loadAdminData();
    }
  };

  const handleDeleteProject = async (slug: string) => {
    await callBattleworldApi({ action: "delete_project", slug });
    flash(`Deleted project "${slug}".`);
    if (editProj.slug === slug) setEditProj(BLANK_PROJECT);
    loadAdminData();
  };

  const handleUploadToBucket = async (
    file: File,
    bucket: "resumes" | "portfolio-media",
    onDone: (publicUrl: string) => void
  ) => {
    setUploading(true);
    flash(null, null);
    try {
      const supabase = getSupabaseClient();
      const token = supabase
        ? (await supabase.auth.getSession()).data.session?.access_token
        : undefined;
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);

      const res = await fetch("/api/battleworld/upload", {
        method: "POST",
        headers,
        body: formData,
      });
      const json = await res.json();
      if (!json?.ok || !json?.url) {
        flash(null, `Upload failed: ${json?.error || "Unknown error"}`);
        setUploading(false);
        return;
      }
      onDone(json.url);
      setUploading(false);
      loadAdminData();
    } catch {
      flash(null, "Upload failed. Please try again.");
      setUploading(false);
    }
  };

  const handleAddWidget = async (e: FormEvent) => {
    e.preventDefault();
    const res = await callBattleworldApi({
      action: "add_widget",
      row: {
        title: wTitle.trim(),
        subtitle: wSubtitle.trim() || null,
        stat_value: wStat.trim() || null,
        body: wBody.trim() || null,
        cta_label: wCtaLabel.trim() || null,
        cta_href: wCtaHref.trim() || null,
        placement: wPlacement,
        visible: true,
        sort_order: widgets.length * 10 + 10,
      },
    });
    if (!res?.ok) {
      flash(null, res?.error || "Failed to add widget");
    } else {
      flash("Widget created & live on site!");
      setWTitle("");
      setWSubtitle("");
      setWStat("");
      setWBody("");
      setWCtaLabel("");
      setWCtaHref("");
      loadAdminData();
    }
  };

  const handleToggleWidget = async (w: PortfolioWidget) => {
    await callBattleworldApi({ action: "toggle_widget", id: w.id, visible: !w.visible });
    loadAdminData();
  };

  const handleDeleteWidget = async (id: string) => {
    await callBattleworldApi({ action: "delete_widget", id });
    loadAdminData();
  };

  const handleSaveSiteSettings = async (e: FormEvent) => {
    e.preventDefault();
    const res = await callBattleworldApi({
      action: "save_settings",
      rows: [
        { key: "resume", value: { url: resumeUrl }, updated_at: new Date().toISOString() },
        {
          key: "profile",
          value: {
            bio: heroBio,
            philosophy,
            availability,
            email: contactEmail,
            phone: contactPhone,
            linkedinUrl,
            githubUrl,
            profilePhotoUrl,
          },
          updated_at: new Date().toISOString(),
        },
      ],
    });
    if (!res?.ok) {
      flash(null, res?.error || "Save failed");
    } else {
      flash("Site settings, email, resume & profile saved!");
    }
  };

  const handlePublishPost = async (e: FormEvent) => {
    e.preventDefault();
    const slug = postTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const res = await callBattleworldApi({
      action: "publish_post",
      row: {
        title: postTitle.trim(),
        slug,
        tag: postTag,
        excerpt: postExcerpt.trim(),
        content: postContent.trim(),
        status: "published",
      },
    });
    if (!res?.ok) {
      flash(null, res?.error || "Publish failed");
    } else {
      flash("Post published!");
      setPostTitle("");
      setPostExcerpt("");
      setPostContent("");
      loadAdminData();
    }
  };

  if (authState !== "authorized") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper-base text-pin text-ink-primary">
        UNLOCKING BATTLEWORLD...
      </main>
    );
  }

  const tabs: { id: TabId; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Visitors", icon: BarChart3 },
    { id: "jobs", label: "Job Radar", icon: Briefcase },
    { id: "projects", label: "Projects CMS", icon: FolderKanban },
    { id: "widgets", label: "Widgets", icon: LayoutGrid },
    { id: "media", label: "Resume & Media", icon: FileUp },
    { id: "content", label: "Email & Profile", icon: Settings },
    { id: "leads", label: "Blogs & Leads", icon: Inbox },
  ];

  const projectsList = dbProjects.length > 0 ? dbProjects : staticProjects;

  return (
    <main className="min-h-screen bg-paper-base pt-8">
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-24 space-y-8">
        {/* Header with 15-Min Countdown */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-6">
          <div>
            <p className="text-pin text-accent-press inline-flex items-center gap-2">
              <Shield className="h-4 w-4" /> BATTLEWORLD · {sessionEmail}
            </p>
            <h1 className="font-display text-5xl sm:text-6xl uppercase leading-none text-ink-black mt-1">
              Battleworld
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <SessionCountdown initialMs={msRemaining} onExpire={handleAutoExpire} />
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 border border-ink-primary px-4 py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Lock
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  flash(null, null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-pin border border-ink-primary transition-colors cursor-pointer ${
                  active
                    ? "bg-ink-primary text-paper-base"
                    : "bg-paper-alt text-ink-primary hover:bg-ink-primary hover:text-paper-base"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="border border-ink-primary bg-paper-alt p-4 text-xs font-mono text-ink-primary inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-accent-press" /> {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="border-2 border-accent-press bg-paper-alt p-4 text-xs font-mono text-accent-press">
            {errorMsg}
          </div>
        )}

        {/* ================= TAB 1: OVERVIEW & VISITORS ================= */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-ink-primary">
              <div className="border-r border-b border-ink-primary p-5 bg-paper-alt">
                <p className="text-pin text-ink-muted">Unique Visitors</p>
                <p className="font-display text-5xl text-ink-black mt-1">{visitors.length}</p>
              </div>
              <div className="border-r border-b border-ink-primary p-5 bg-paper-alt">
                <p className="text-pin text-ink-muted">Total Visits</p>
                <p className="font-display text-5xl text-ink-black mt-1">
                  {visitors.reduce((s, v) => s + (v.visit_count || 1), 0)}
                </p>
              </div>
              <div className="border-r border-b border-ink-primary p-5 bg-paper-alt">
                <p className="text-pin text-ink-muted">DB Projects</p>
                <p className="font-display text-5xl text-ink-black mt-1">{dbProjects.length}</p>
              </div>
              <div className="border-r border-b border-ink-primary p-5 bg-paper-alt">
                <p className="text-pin text-ink-muted">Active Widgets</p>
                <p className="font-display text-5xl text-accent-press mt-1">
                  {widgets.filter((w) => w.visible).length}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-pin text-ink-muted">
                LOCALHOST &amp; ADMIN ROUTES ARE EXCLUDED FROM TRACKING
              </p>
              {visitors.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await callBattleworldApi({ action: "clear_visitors" });
                    if (res?.ok) {
                      setVisitors([]);
                      setStatusMsg("Cleared old/test visitor rows.");
                    }
                  }}
                  className="border border-ink-primary px-3 py-1.5 text-pin text-ink-primary hover:bg-accent-press hover:text-paper-base hover:border-accent-press transition-colors cursor-pointer"
                >
                  Clear Old / Test Visitors
                </button>
              )}
            </div>

            <div className="border border-ink-primary bg-paper-alt overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="border-b border-ink-primary bg-ink-primary text-paper-base uppercase">
                  <tr>
                    <th className="p-3">Visitor Key</th>
                    <th className="p-3">Visits</th>
                    <th className="p-3">Last Path</th>
                    <th className="p-3">Device</th>
                    <th className="p-3">Country</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-primary/25">
                  {visitors.slice((visitorPage - 1) * 15, visitorPage * 15).map((v) => (
                    <tr key={v.id}>
                      <td className="p-3 font-medium">{v.visitor_key.slice(0, 18)}…</td>
                      <td className="p-3">{v.visit_count}</td>
                      <td className="p-3">{v.last_path}</td>
                      <td className="p-3">{v.device_hint || "-"}</td>
                      <td className="p-3">{v.country || "-"}</td>
                    </tr>
                  ))}
                  {visitors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-ink-muted">
                        No visitors recorded yet (run supabase/schema.sql in SQL Editor first).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {visitors.length > 15 && (
                <div className="flex items-center justify-between border-t border-ink-primary bg-paper-base px-4 py-2 text-pin">
                  <button
                    type="button"
                    disabled={visitorPage <= 1}
                    onClick={() => setVisitorPage((p) => Math.max(1, p - 1))}
                    className="border border-ink-primary px-3 py-1 disabled:opacity-40 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="text-ink-muted">
                    PAGE {visitorPage} / {Math.ceil(visitors.length / 15)}
                  </span>
                  <button
                    type="button"
                    disabled={visitorPage >= Math.ceil(visitors.length / 15)}
                    onClick={() => setVisitorPage((p) => p + 1)}
                    className="border border-ink-primary px-3 py-1 disabled:opacity-40 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <JobRadarTab getAuthHeaders={getAuthHeaders} />
        )}

        {/* ================= TAB 2: PROJECTS CMS ================= */}
        {activeTab === "projects" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              <button
                type="button"
                onClick={handleSeedProjects}
                className="w-full inline-flex items-center justify-center gap-2 border border-ink-primary bg-accent-press text-paper-base py-2.5 text-pin hover:bg-ink-primary cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Sync All 9 Resume Projects to DB
              </button>
              <button
                type="button"
                onClick={() => selectProjectForEdit(BLANK_PROJECT)}
                className="w-full inline-flex items-center justify-center gap-2 border border-ink-primary bg-paper-alt py-2 text-pin hover:bg-ink-primary hover:text-paper-base cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> New Project
              </button>

              <div className="border-t border-l border-ink-primary">
                {projectsList.map((p) => (
                  <div
                    key={p.slug}
                    className={`border-r border-b border-ink-primary p-3 flex items-center justify-between gap-2 ${
                      editProj.slug === p.slug ? "bg-ink-primary text-paper-base" : "bg-paper-alt"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectProjectForEdit(p)}
                      className="text-left flex-1 cursor-pointer"
                    >
                      <p className="font-editorial font-bold text-base leading-tight">{p.name}</p>
                      <p className="text-[10px] font-mono uppercase opacity-75">
                        {p.ownership} · {p.period}
                      </p>
                    </button>
                    {dbProjects.some((dp) => dp.slug === p.slug) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.slug)}
                        className="p-1.5 opacity-70 hover:opacity-100 cursor-pointer"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveProject}
              className="lg:col-span-8 border border-ink-primary bg-paper-alt p-6 space-y-4"
            >
              <p className="text-pin text-accent-press">
                {editProj.slug ? `EDITING: ${editProj.slug}` : "CREATE NEW PROJECT"}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={editProj.name}
                  onChange={(e) => setEditProj({ ...editProj, name: e.target.value })}
                  placeholder="Project Name *"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={editProj.slug}
                  onChange={(e) => setEditProj({ ...editProj, slug: e.target.value })}
                  placeholder="slug (auto from name)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
              </div>

              <input
                value={editProj.subtitle}
                onChange={(e) => setEditProj({ ...editProj, subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <select
                  value={editProj.ownership}
                  onChange={(e) =>
                    setEditProj({
                      ...editProj,
                      ownership: e.target.value as "personal" | "enterprise",
                    })
                  }
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-xs font-mono uppercase outline-none"
                >
                  <option value="personal">Personal</option>
                  <option value="enterprise">Enterprise</option>
                </select>
                <select
                  value={editProj.category}
                  onChange={(e) =>
                    setEditProj({
                      ...editProj,
                      category: e.target.value as ResumeProject["category"],
                    })
                  }
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-xs font-mono uppercase outline-none"
                >
                  <option value="sfcc">SFCC</option>
                  <option value="fullstack">Full-Stack</option>
                  <option value="ai">AI</option>
                  <option value="webgl">WebGL</option>
                </select>
                <input
                  value={editProj.period}
                  onChange={(e) => setEditProj({ ...editProj, period: e.target.value })}
                  placeholder="Period"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={editProj.impactBadge ?? ""}
                  onChange={(e) => setEditProj({ ...editProj, impactBadge: e.target.value })}
                  placeholder="Badge"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={editProj.liveUrl}
                  onChange={(e) => setEditProj({ ...editProj, liveUrl: e.target.value })}
                  placeholder="Live URL (https://...)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={editProj.repoUrl ?? ""}
                  onChange={(e) => setEditProj({ ...editProj, repoUrl: e.target.value })}
                  placeholder="Repo / GitHub URL"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  value={editProj.image ?? ""}
                  onChange={(e) => setEditProj({ ...editProj, image: e.target.value })}
                  placeholder="Image / SVG URL"
                  className="sm:col-span-8 bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <label className="sm:col-span-4 text-center border border-ink-primary bg-paper-base py-2 px-3 text-pin cursor-pointer hover:bg-ink-primary hover:text-paper-base">
                  {uploading ? "Uploading..." : "Upload Image/SVG"}
                  <input
                    type="file"
                    accept="image/*,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleUploadToBucket(f, "portfolio-media", (url) => {
                          setEditProj((prev) => ({ ...prev, image: url }));
                          flash("Project image uploaded!");
                        });
                      }
                    }}
                  />
                </label>
              </div>

              <textarea
                rows={2}
                value={editProj.summary}
                onChange={(e) => setEditProj({ ...editProj, summary: e.target.value })}
                placeholder="Summary"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={2}
                  value={editProj.challenge}
                  onChange={(e) => setEditProj({ ...editProj, challenge: e.target.value })}
                  placeholder="Challenge"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <textarea
                  rows={2}
                  value={editProj.solution}
                  onChange={(e) => setEditProj({ ...editProj, solution: e.target.value })}
                  placeholder="Solution"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
              </div>
              <input
                value={projFeaturesText}
                onChange={(e) => setProjFeaturesText(e.target.value)}
                placeholder="Features (comma-separated)"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <textarea
                rows={3}
                value={projHighlightsText}
                onChange={(e) => setProjHighlightsText(e.target.value)}
                placeholder="Highlights (one bullet per line)"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <input
                value={projStackText}
                onChange={(e) => setProjStackText(e.target.value)}
                placeholder="Tech Stack (comma-separated)"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />

              <button
                type="submit"
                className="bg-ink-primary text-paper-base px-6 py-2.5 text-pin hover:bg-accent-press transition-colors cursor-pointer"
              >
                Save Project to Supabase
              </button>
            </form>
          </div>
        )}

        {/* ================= TAB 3: WIDGETS BUILDER ================= */}
        {activeTab === "widgets" && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddWidget}
              className="border border-ink-primary bg-paper-alt p-6 space-y-4"
            >
              <p className="text-pin text-accent-press">ADD CUSTOM PORTFOLIO WIDGET</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={wTitle}
                  onChange={(e) => setWTitle(e.target.value)}
                  placeholder="Widget Title *"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={wSubtitle}
                  onChange={(e) => setWSubtitle(e.target.value)}
                  placeholder="Eyebrow Label (optional)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={wStat}
                  onChange={(e) => setWStat(e.target.value)}
                  placeholder="Big Stat (e.g. 4K+, NEW)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={wBody}
                onChange={(e) => setWBody(e.target.value)}
                placeholder="Widget description..."
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={wCtaLabel}
                  onChange={(e) => setWCtaLabel(e.target.value)}
                  placeholder="Button Label (optional)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <input
                  value={wCtaHref}
                  onChange={(e) => setWCtaHref(e.target.value)}
                  placeholder="Button URL (e.g. /contact)"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <select
                  value={wPlacement}
                  onChange={(e) =>
                    setWPlacement(e.target.value as PortfolioWidget["placement"])
                  }
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-xs font-mono uppercase outline-none"
                >
                  <option value="home_bottom">Home (Bottom)</option>
                  <option value="home_top">Home (Top)</option>
                  <option value="projects">Projects Page</option>
                  <option value="about">About Page</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-ink-primary text-paper-base px-6 py-2.5 text-pin hover:bg-accent-press cursor-pointer"
              >
                Create Widget
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {widgets.map((w) => (
                <div
                  key={w.id}
                  className="border border-ink-primary bg-paper-alt p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-[10px] font-mono uppercase text-ink-muted">
                      {w.placement} · {w.visible ? "VISIBLE" : "HIDDEN"}
                    </p>
                    <p className="font-editorial font-bold text-xl">{w.title}</p>
                    {w.body && <p className="text-xs text-ink-muted mt-1">{w.body}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleWidget(w)}
                      className="p-2 border border-ink-primary hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                      aria-label="Toggle visibility"
                    >
                      {w.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWidget(w.id)}
                      className="p-2 border border-ink-primary hover:bg-accent-press hover:text-paper-base cursor-pointer"
                      aria-label="Delete widget"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: RESUME PDF & MEDIA VAULT ================= */}
        {activeTab === "media" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-ink-primary bg-paper-alt p-6 space-y-4">
                <p className="text-pin text-accent-press">UPLOAD RESUME PDF</p>
                <label className="block border border-dashed border-ink-primary p-6 text-center text-pin cursor-pointer hover:bg-paper-base">
                  {uploading ? "Uploading PDF..." : "Click to Upload Resume PDF"}
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleUploadToBucket(f, "resumes", async (url) => {
                          setResumeUrl(url);
                          await callBattleworldApi({
                            action: "save_settings",
                            rows: [
                              {
                                key: "resume",
                                value: { url },
                                updated_at: new Date().toISOString(),
                              },
                            ],
                          });
                          flash("Resume PDF uploaded & active!");
                        });
                      }
                    }}
                  />
                </label>
                <p className="text-[11px] font-mono break-all text-ink-muted">
                  Active CV: {resumeUrl}
                </p>
              </div>

              <div className="border border-ink-primary bg-paper-alt p-6 space-y-4">
                <p className="text-pin text-ink-primary">UPLOAD IMAGE / SVG / PROFILE PHOTO</p>
                <label className="block border border-dashed border-ink-primary p-6 text-center text-pin cursor-pointer hover:bg-paper-base">
                  {uploading ? "Uploading..." : "Click to Upload to portfolio-media"}
                  <input
                    type="file"
                    accept="image/*,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleUploadToBucket(f, "portfolio-media", () => {
                          flash("Image uploaded to Media Vault!");
                        });
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {mediaFiles.map((f) => (
                <div key={f.name} className="border border-ink-primary bg-paper-alt p-3 space-y-2">
                  <div className="aspect-[3/2] bg-paper-base border border-ink-primary/40 flex items-center justify-center overflow-hidden">
                    <img src={f.url} alt={f.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(f.url);
                      flash(`Copied URL for ${f.name}`);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1 border border-ink-primary py-1 text-[10px] font-mono uppercase hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy URL
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: EMAIL, PROFILE & SITE CONTENT ================= */}
        {activeTab === "content" && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="border border-ink-primary bg-paper-alt p-6 space-y-4"
          >
            <p className="text-pin text-accent-press">EDIT EMAIL, CONTACT, PROFILE &amp; BIO</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Contact Email"
                className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone"
                className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <input
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="LinkedIn URL"
                className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <input
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="GitHub URL"
                className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
            </div>
            <input
              value={profilePhotoUrl}
              onChange={(e) => setProfilePhotoUrl(e.target.value)}
              placeholder="Profile Photo URL"
              className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
            />
            <input
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              placeholder="Availability banner"
              className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
            />
            <textarea
              rows={3}
              value={heroBio}
              onChange={(e) => setHeroBio(e.target.value)}
              placeholder="Short Bio"
              className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
            />
            <textarea
              rows={2}
              value={philosophy}
              onChange={(e) => setPhilosophy(e.target.value)}
              placeholder="Engineering Philosophy"
              className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              className="bg-ink-primary text-paper-base px-6 py-2.5 text-pin hover:bg-accent-press cursor-pointer"
            >
              Save All Site Settings
            </button>
          </form>
        )}

        {/* ================= TAB 6: BLOGS, THOUGHTS & LEADS ================= */}
        {activeTab === "leads" && (
          <div className="space-y-8">
            <form
              onSubmit={handlePublishPost}
              className="border border-ink-primary bg-paper-alt p-6 space-y-4"
            >
              <p className="text-pin text-accent-press">PUBLISH BLOG / THOUGHT</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Title *"
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
                />
                <select
                  value={postTag}
                  onChange={(e) => setPostTag(e.target.value as IdeaTag)}
                  className="bg-paper-base border border-ink-primary px-3 py-2 text-xs font-mono uppercase outline-none"
                >
                  <option value="BUILDING NOW">BUILDING NOW</option>
                  <option value="OPEN FOR COLLAB">OPEN FOR COLLAB</option>
                  <option value="DEVLOG">DEVLOG</option>
                  <option value="IDEA">IDEA</option>
                </select>
              </div>
              <input
                required
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                placeholder="Short summary *"
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <textarea
                required
                rows={4}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Full content..."
                className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                className="bg-ink-primary text-paper-base px-6 py-2 text-pin hover:bg-accent-press cursor-pointer"
              >
                Publish Post
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-pin text-accent-press">CONTACT INQUIRIES ({inquiries.length})</p>
                {inquiries.map((inq) => (
                  <div key={inq.id} className="border border-ink-primary bg-paper-alt p-4 space-y-1">
                    <p className="font-bold text-sm">{inq.name} · {inq.email}</p>
                    <p className="text-xs text-accent-press">{inq.subject}</p>
                    <p className="text-xs text-ink-muted pt-1">{inq.message}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <p className="text-pin text-ink-primary">PUBLISHED POSTS ({posts.length})</p>
                {posts.map((p) => (
                  <div key={p.id} className="border border-ink-primary bg-paper-alt p-4">
                    <p className="text-[10px] font-mono uppercase text-ink-muted">{p.tag}</p>
                    <p className="font-bold text-sm">{p.title}</p>
                  </div>
                ))}
                {collabs.length > 0 && (
                  <p className="text-pin text-ink-muted pt-2">
                    Collab Requests: {collabs.length}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
