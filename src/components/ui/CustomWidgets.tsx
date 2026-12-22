"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PortfolioWidget } from "@/lib/cms";

export function CustomWidgets({
  placement,
}: {
  placement: PortfolioWidget["placement"];
}) {
  const [widgets, setWidgets] = useState<PortfolioWidget[]>([]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      import("@/lib/cms")
        .then(({ fetchLiveWidgets }) => fetchLiveWidgets(placement))
        .then((rows) => {
          if (!cancelled) setWidgets(rows);
        })
        .catch(() => {});
    }, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placement]);

  if (widgets.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-ink-primary">
        {widgets.map((w) => (
          <article
            key={w.id}
            className="border-r border-b border-ink-primary p-6 bg-paper-alt flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              {w.subtitle && <p className="text-pin text-accent-press">{w.subtitle}</p>}
              {w.stat_value && (
                <p className="font-display text-5xl leading-none text-ink-black">
                  {w.stat_value}
                </p>
              )}
              <h3 className="font-editorial font-bold text-2xl text-ink-primary">
                {w.title}
              </h3>
              {w.body && (
                <p className="text-sm text-ink-muted leading-relaxed">{w.body}</p>
              )}
            </div>
            {w.cta_label && w.cta_href && (
              <div className="pt-3 border-t border-ink-primary/25">
                {w.cta_href.startsWith("http") ? (
                  <a
                    href={w.cta_href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-pin text-ink-primary hover:text-accent-press"
                  >
                    {w.cta_label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={w.cta_href}
                    className="inline-flex items-center gap-1 text-pin text-ink-primary hover:text-accent-press"
                  >
                    {w.cta_label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
