"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Crown } from "lucide-react";
import { generateDailyCrowns, formatTime } from "@/lib/puzzles";

// Muted vintage newsprint region tints matching #d3cbc2 palette
const REGION_COLORS = [
  "#dfd5c7",
  "#c9c1b5",
  "#b8c2be",
  "#d8c0b4",
  "#c5c0ce",
  "#d1ccb2",
];

type CellState = 0 | 1 | 2; // 0 = empty, 1 = X mark, 2 = Crown

export function CrownsGame({
  dateKey,
  onWin,
}: {
  dateKey: string;
  onWin: (seconds: number, summary: string) => void;
}) {
  const puzzle = useMemo(() => generateDailyCrowns(dateKey), [dateKey]);
  const [board, setBoard] = useState<CellState[][]>(() =>
    Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(0))
  );
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  // Compute live rule conflicts (row, col, region, touching diagonal)
  const conflicts = useMemo(() => {
    const crowns: [number, number][] = [];
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (board[r][c] === 2) crowns.push([r, c]);
      }
    }
    const bad = new Set<string>();
    for (let i = 0; i < crowns.length; i++) {
      for (let j = i + 1; j < crowns.length; j++) {
        const [r1, c1] = crowns[i];
        const [r2, c2] = crowns[j];
        const sameRow = r1 === r2;
        const sameCol = c1 === c2;
        const sameReg = puzzle.regions[r1][c1] === puzzle.regions[r2][c2];
        const touching = Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;
        if (sameRow || sameCol || sameReg || touching) {
          bad.add(`${r1},${c1}`);
          bad.add(`${r2},${c2}`);
        }
      }
    }
    return { count: crowns.length, bad };
  }, [board, puzzle]);

  useEffect(() => {
    if (!won && conflicts.count === puzzle.size && conflicts.bad.size === 0) {
      setWon(true);
      onWin(seconds, `Crowns ${dateKey} solved in ${formatTime(seconds)} (6/6)`);
    }
  }, [conflicts, puzzle.size, won, seconds, onWin, dateKey]);

  const cycleCell = (r: number, c: number) => {
    if (won) return;
    setBoard((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((v, ci) => (ci === c ? (((v + 1) % 3) as CellState) : v)) : row
      )
    );
  };

  const reset = () => {
    setBoard(Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(0)));
    setSeconds(0);
    setWon(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-pin">
        <span className="text-ink-muted">
          TAP: EMPTY → × → ♛ ({conflicts.count}/{puzzle.size})
        </span>
        <div className="flex items-center gap-3">
          <span className="text-ink-primary font-medium">{formatTime(seconds)}</span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 border border-ink-primary px-2.5 py-1 hover:bg-ink-primary hover:text-paper-base cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[360px] grid grid-cols-6 border-2 border-ink-primary select-none">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const reg = puzzle.regions[r][c];
            const isBad = conflicts.bad.has(`${r},${c}`);
            const topEdge = r === 0 || puzzle.regions[r - 1][c] !== reg;
            const leftEdge = c === 0 || puzzle.regions[r][c - 1] !== reg;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => cycleCell(r, c)}
                aria-label={`Row ${r + 1} Column ${c + 1}`}
                style={{ backgroundColor: isBad ? "#d99282" : REGION_COLORS[reg] }}
                className={`aspect-square flex items-center justify-center border-r border-b border-ink-primary/40 cursor-pointer transition-transform active:scale-95 ${
                  topEdge ? "border-t-2 border-t-ink-primary" : ""
                } ${leftEdge ? "border-l-2 border-l-ink-primary" : ""}`}
              >
                {cell === 1 && <span className="text-ink-muted text-lg font-mono">×</span>}
                {cell === 2 && (
                  <Crown
                    className={`h-6 w-6 ${
                      isBad ? "text-ink-black" : "text-ink-primary fill-ink-primary"
                    }`}
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      <p className="text-xs text-ink-muted text-center">
        Place 1 Crown per row, column, and shaded region. No two crowns may touch, even diagonally.
      </p>
    </div>
  );
}
