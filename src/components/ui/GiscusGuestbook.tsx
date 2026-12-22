"use client";

import { useEffect, useRef } from "react";
import { MessageSquare } from "lucide-react";

export function GiscusGuestbook() {
  const containerRef = useRef<HTMLDivElement>(null);
  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
  const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

  useEffect(() => {
    if (!repo || !repoId || !categoryId || !containerRef.current) return;
    if (containerRef.current.querySelector("script")) return;

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-repo", repo);
    script.setAttribute("data-repo-id", repoId);
    script.setAttribute("data-category", category);
    script.setAttribute("data-category-id", categoryId);
    script.setAttribute("data-mapping", "specific");
    script.setAttribute("data-term", "portfolio-guestbook");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", "light");
    script.setAttribute("data-lang", "en");
    containerRef.current.appendChild(script);
  }, [repo, repoId, category, categoryId]);

  if (!repo || !repoId || !categoryId) return null;

  return (
    <section className="space-y-4 border-t border-ink-primary/30 pt-10">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-accent-press" />
        <p className="text-pin text-accent-press">GUESTBOOK (POWERED BY GITHUB DISCUSSIONS)</p>
      </div>
      <div
        ref={containerRef}
        className="border border-ink-primary bg-paper-alt p-4 sm:p-6"
      />
    </section>
  );
}
