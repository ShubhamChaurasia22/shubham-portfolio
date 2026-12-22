"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error cleanly (hook Sentry SDK here once NEXT_PUBLIC_SENTRY_DSN is connected)
    console.error("Runtime boundary caught:", error.digest || error.message);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper-base px-6 text-center gap-6">
      <p className="text-pin text-accent-press">UNEXPECTED ERROR</p>
      <h1 className="font-display text-5xl sm:text-7xl uppercase leading-none text-ink-black">
        Something Broke
      </h1>
      <p className="max-w-md text-sm text-ink-muted">
        A temporary glitch interrupted this page. Try reloading or jump back to the front page.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-ink-primary text-paper-base px-5 py-2.5 text-pin hover:bg-accent-press cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-ink-primary px-5 py-2.5 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
