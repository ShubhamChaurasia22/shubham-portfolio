"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Eraser, PenTool, Send } from "lucide-react";
import { getOrCreateVisitorKey } from "@/components/telemetry/VisitorTracker";
import { trackEvent } from "@/lib/analytics";

interface StampEntry {
  id: string;
  author_name: string;
  role_or_city: string | null;
  note: string;
  svg_path: string;
  created_at: string;
}

const PRESET_STAMPS = [
  {
    label: "Star",
    path: "M140 16 L151 44 L181 44 L157 62 L166 90 L140 73 L114 90 L123 62 L99 44 L129 44 L140 16",
  },
  {
    label: "Bolt",
    path: "M150 14 L118 58 L142 58 L128 96 L166 50 L140 50 L150 14",
  },
  {
    label: "Check",
    path: "M96 58 L124 84 L186 26",
  },
];

export function InkGuestbook() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef<string[]>([]);
  const currentStrokeRef = useRef<string[]>([]);

  const [stamps, setStamps] = useState<StampEntry[]>([]);
  const [visibleCount, setVisibleCount] = useState(4);
  const [authorName, setAuthorName] = useState("");
  const [roleOrCity, setRoleOrCity] = useState("");
  const [note, setNote] = useState("");
  const [hasInk, setHasInk] = useState(false);
  const [presetPath, setPresetPath] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetch("/api/guestbook")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.stamps)) setStamps(data.stamps);
      })
      .catch(() => {});
  }, []);

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.round((e.clientX - rect.left) * scaleX),
      y: Math.round((e.clientY - rect.top) * scaleY),
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setPresetPath(null);
    setHasInk(false);
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    setPresetPath(null);
    drawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = "#1d1d1b";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    currentStrokeRef.current = [`M${x} ${y}`];
    setHasInk(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    currentStrokeRef.current.push(`L${x} ${y}`);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      strokesRef.current.push(currentStrokeRef.current.join(" "));
      currentStrokeRef.current = [];
    }
  };

  const applyPreset = (path: string) => {
    clearCanvas();
    setPresetPath(path);
    setHasInk(true);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p2d = new Path2D(path);
    ctx.strokeStyle = "#1d1d1b";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(p2d);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const svgPath = presetPath || strokesRef.current.join(" ");
    if (!authorName.trim() || !note.trim() || !svgPath) {
      setFeedback("Draw an ink stamp (or pick one), then enter your name and note.");
      return;
    }

    setStatus("saving");
    setFeedback("");
    try {
      const visitorKey = await getOrCreateVisitorKey();
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorKey,
          authorName: authorName.trim(),
          roleOrCity: roleOrCity.trim(),
          note: note.trim(),
          svgPath,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setStatus("error");
        setFeedback(data?.error || "Could not stamp guestbook.");
        return;
      }

      if (data.stamp) {
        setStamps((prev) => [data.stamp, ...prev].slice(0, 18));
      }
      trackEvent("guestbook_stamp", { has_city: Boolean(roleOrCity.trim()) });
      setAuthorName("");
      setRoleOrCity("");
      setNote("");
      clearCanvas();
      setStatus("saved");
      setFeedback("Stamped onto the broadsheet!");
    } catch {
      setStatus("error");
      setFeedback("Network error while saving stamp.");
    }
  };

  return (
    <section className="surface-gunmetal p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-primary/25 pb-4">
        <div className="space-y-1">
          <p className="text-pin text-accent-press inline-flex items-center gap-1.5">
            <PenTool className="h-3.5 w-3.5" /> INK-STAMP GUESTBOOK
          </p>
          <h2 className="font-display text-3xl uppercase tracking-tight text-ink-primary">
            Sign the Broadsheet
          </h2>
        </div>
        <span className="text-pin text-ink-muted">NO LOGIN NEEDED</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-pin text-ink-muted">
              <span>DRAW SIGNATURE / DOODLE</span>
              <div className="flex items-center gap-1.5">
                {PRESET_STAMPS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p.path)}
                    className="border border-ink-primary/50 px-2 py-0.5 text-[10px] hover:bg-ink-primary hover:text-paper-base cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 border border-ink-primary/50 px-2 py-0.5 text-[10px] hover:bg-accent-press hover:text-paper-base cursor-pointer"
                >
                  <Eraser className="h-3 w-3" /> Clear
                </button>
              </div>
            </div>
            <canvas
              ref={canvasRef}
              width={280}
              height={110}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-28 border border-ink-primary bg-paper-base touch-none cursor-crosshair"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name *"
              maxLength={60}
              className="bg-paper-base border border-ink-primary px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent-press"
            />
            <input
              value={roleOrCity}
              onChange={(e) => setRoleOrCity(e.target.value)}
              placeholder="Role or city (optional)"
              maxLength={60}
              className="bg-paper-base border border-ink-primary px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent-press"
            />
          </div>

          <input
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Leave a quick note (max 180 chars) *"
            maxLength={180}
            className="w-full bg-paper-base border border-ink-primary px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent-press"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span
              className={`text-xs ${
                status === "error" ? "text-accent-press" : "text-ink-muted"
              }`}
            >
              {feedback}
            </span>
            <button
              type="submit"
              disabled={status === "saving" || !hasInk}
              className="inline-flex h-8 items-center gap-1.5 border border-ink-primary bg-ink-primary px-4 text-pin text-paper-base hover:bg-accent-press hover:border-accent-press transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{status === "saving" ? "Stamping..." : "Stamp Paper"}</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-7">
          {stamps.length === 0 ? (
            <div className="h-full min-h-[200px] border border-dashed border-ink-primary/40 flex items-center justify-center p-6 text-center text-xs text-ink-muted">
              Be the first to stamp the broadsheet with an ink signature.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stamps.slice(0, visibleCount).map((s) => (
                  <div
                    key={s.id}
                    className="border border-ink-primary bg-paper-base p-3 space-y-2"
                  >
                    <svg
                      viewBox="0 0 280 110"
                      className="w-full h-16 border-b border-ink-primary/20"
                      aria-label={`Ink stamp by ${s.author_name}`}
                    >
                      <path
                        d={s.svg_path}
                        fill="none"
                        stroke="#1d1d1b"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-xs text-ink-primary leading-snug">{s.note}</p>
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase text-ink-muted">
                      <span>{s.author_name}</span>
                      {s.role_or_city && <span>{s.role_or_city}</span>}
                    </div>
                  </div>
                ))}
              </div>
              {stamps.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + 4)}
                  className="w-full border border-ink-primary bg-paper-base py-2 text-pin text-ink-primary hover:bg-ink-primary hover:text-paper-base transition-colors cursor-pointer"
                >
                  Load More Stamps ({stamps.length - visibleCount} remaining)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
