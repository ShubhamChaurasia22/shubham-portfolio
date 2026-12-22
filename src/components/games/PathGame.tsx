"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Undo2 } from "lucide-react";
import { generateDailyPath, formatTime } from "@/lib/puzzles";

export function PathGame({
  dateKey,
  onWin,
}: {
  dateKey: string;
  onWin: (seconds: number, summary: string) => void;
}) {
  const puzzle = useMemo(() => generateDailyPath(dateKey), [dateKey]);
  const startKey = useMemo(
    () => Object.entries(puzzle.waypoints).find(([, n]) => n === 1)?.[0] || "0,0",
    [puzzle]
  );
  const [startR, startC] = startKey.split(",").map(Number);

  const [path, setPath] = useState<[number, number][]>([[startR, startC]]);
  const [dragging, setDragging] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  const pathSet = useMemo(() => new Set(path.map(([r, c]) => `${r},${c}`)), [path]);

  // Next expected numbered waypoint
  const highestHit = useMemo(() => {
    let max = 0;
    for (const [r, c] of path) {
      const n = puzzle.waypoints[`${r},${c}`];
      if (n && n > max) max = n;
    }
    return max;
  }, [path, puzzle]);

  useEffect(() => {
    const total = puzzle.size * puzzle.size;
    if (!won && path.length === total && highestHit === puzzle.maxNumber) {
      const [lastR, lastC] = path[path.length - 1];
      if (puzzle.waypoints[`${lastR},${lastC}`] === puzzle.maxNumber) {
        setWon(true);
        onWin(seconds, `Path ${dateKey} solved in ${formatTime(seconds)} (25/25)`);
      }
    }
  }, [path, highestHit, puzzle, won, seconds, onWin, dateKey]);

  const tryStep = (r: number, c: number) => {
    if (won) return;
    const [lr, lc] = path[path.length - 1];
    // Allow stepping back onto previous cell
    if (path.length >= 2 && path[path.length - 2][0] === r && path[path.length - 2][1] === c) {
      setPath((p) => p.slice(0, -1));
      return;
    }
    const manhattan = Math.abs(lr - r) + Math.abs(lc - c);
    if (manhattan !== 1) return;
    if (pathSet.has(`${r},${c}`)) return;

    const wp = puzzle.waypoints[`${r},${c}`];
    if (wp && wp !== highestHit + 1) return;

    setPath((p) => [...p, [r, c]]);
  };

  const reset = () => {
    setPath([[startR, startC]]);
    setSeconds(0);
    setWon(false);
  };

  const undo = () => {
    if (!won && path.length > 1) setPath((p) => p.slice(0, -1));
  };

  const cellSize = 100 / puzzle.size;

  return (
    <div
      className="space-y-4 select-none"
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-pin">
        <span className="text-ink-muted">
          CELLS: {path.length}/{puzzle.size * puzzle.size} · NEXT: {Math.min(highestHit + 1, puzzle.maxNumber)}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-ink-primary font-medium mr-1">{formatTime(seconds)}</span>
          <button
            type="button"
            onClick={undo}
            className="inline-flex items-center gap-1 border border-ink-primary px-2.5 py-1 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
          >
            <Undo2 className="h-3 w-3" /> Undo
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 border border-ink-primary px-2.5 py-1 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      <div className="relative mx-auto max-w-[350px] aspect-square border-2 border-ink-primary bg-paper-alt touch-none">
        {/* SVG ink trail connecting visited cell centers */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full z-10"
          viewBox="0 0 100 100"
        >
          <polyline
            fill="none"
            stroke="#1d1d1b"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.88"
            points={path
              .map(([r, c]) => `${c * cellSize + cellSize / 2},${r * cellSize + cellSize / 2}`)
              .join(" ")}
          />
        </svg>

        <div className="grid grid-cols-5 h-full w-full">
          {Array.from({ length: puzzle.size }).map((_, r) =>
            Array.from({ length: puzzle.size }).map((__, c) => {
              const key = `${r},${c}`;
              const wp = puzzle.waypoints[key];
              const visited = pathSet.has(key);
              const isHead = path[path.length - 1][0] === r && path[path.length - 1][1] === c;
              return (
                <div
                  key={key}
                  onPointerDown={() => {
                    setDragging(true);
                    tryStep(r, c);
                  }}
                  onPointerEnter={() => {
                    if (dragging) tryStep(r, c);
                  }}
                  className={`flex items-center justify-center border border-ink-primary/25 cursor-pointer relative ${
                    visited ? "bg-paper-deep/70" : "bg-transparent"
                  }`}
                >
                  {wp && (
                    <span
                      className={`z-20 h-8 w-8 rounded-full flex items-center justify-center font-mono text-xs font-bold border-2 ${
                        isHead
                          ? "bg-accent-press border-accent-press text-paper-base"
                          : visited
                          ? "bg-ink-primary border-ink-primary text-paper-base"
                          : "bg-paper-base border-ink-primary text-ink-primary"
                      }`}
                    >
                      {wp}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <p className="text-xs text-ink-muted text-center">
        Drag or tap adjacent cells to cover all 25 squares in order from 1 to {puzzle.maxNumber}.
      </p>
    </div>
  );
}
