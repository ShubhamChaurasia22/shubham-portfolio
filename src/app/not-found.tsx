import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-void-deep px-6 text-center gap-6">
      <p className="text-pin text-amber-molten">ERROR 404 · BEYOND THE WALL</p>
      <h1 className="text-brushed-chrome text-6xl sm:text-8xl leading-none">
        Unmapped Territory
      </h1>
      <p className="max-w-md text-sm text-silver-body">
        These coordinates fall outside the known patchwork atlas. Return to the
        Sanctum or browse mapped projects directly.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/"
          className="bg-emerald-core text-void-deep px-5 py-2.5 text-pin font-medium hover:bg-chrome-hi transition-colors"
        >
          Return to Sanctum
        </Link>
        <Link
          href="/projects"
          className="surface-gunmetal px-5 py-2.5 text-pin text-chrome-hi hover:border-emerald-core transition-colors"
        >
          Browse Projects
        </Link>
      </div>
    </main>
  );
}
