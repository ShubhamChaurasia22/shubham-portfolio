export default function Loading() {
  return (
    <div className="min-h-screen bg-paper-base flex items-start justify-center pt-24 px-6">
      <div className="w-full max-w-7xl space-y-6 animate-pulse">
        <div className="h-10 w-56 bg-paper-deep border border-ink-primary/20" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-56 bg-paper-alt border border-ink-primary/20" />
          <div className="h-56 bg-paper-alt border border-ink-primary/20" />
          <div className="h-56 bg-paper-alt border border-ink-primary/20" />
        </div>
      </div>
    </div>
  );
}
