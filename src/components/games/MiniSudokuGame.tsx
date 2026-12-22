"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { generateDailyMiniSudoku, formatTime } from "@/lib/puzzles";

export function MiniSudokuGame({
  dateKey,
  onWin,
}: {
  dateKey: string;
  onWin: (seconds: number, summary: string) => void;
}) {
  const puzzle = useMemo(() => generateDailyMiniSudoku(dateKey), [dateKey]);
  const [board, setBoard] = useState<(number | null)[][]>(() =>
    puzzle.given.map((row) => [...row])
  );
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  const setCell = (val: number | null) => {
    if (won || !selected) return;
    const [r, c] = selected;
    if (puzzle.given[r][c] !== null) return;
    setBoard((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row))
    );
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || won) return;
      if (e.key >= "1" && e.key <= "6") setCell(Number(e.key));
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") setCell(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (won) return;
    const complete = board.every((row, r) =>
      row.every((v, c) => v !== null && v === puzzle.solution[r][c])
    );
    if (complete) {
      setWon(true);
      onWin(seconds, `Mini Sudoku ${dateKey} solved in ${formatTime(seconds)}`);
    }
  }, [board, puzzle.solution, won, seconds, onWin, dateKey]);

  const reset = () => {
    setBoard(puzzle.given.map((row) => [...row]));
    setSeconds(0);
    setWon(false);
    setSelected(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-pin">
        <span className="text-ink-muted">6×6 MINI SUDOKU</span>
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

      <div className="mx-auto max-w-[348px] grid grid-cols-6 border-2 border-ink-primary bg-paper-base select-none">
        {board.map((row, r) =>
          row.map((val, c) => {
            const isGiven = puzzle.given[r][c] !== null;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isWrong = val !== null && !isGiven && val !== puzzle.solution[r][c];
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => setSelected([r, c])}
                className={`aspect-square flex items-center justify-center font-mono text-xl border-r border-b border-ink-primary/35 cursor-pointer ${
                  c === 2 ? "border-r-2 border-r-ink-primary" : ""
                } ${r === 1 || r === 3 ? "border-b-2 border-b-ink-primary" : ""} ${
                  isSel
                    ? "bg-ink-primary text-paper-base"
                    : isWrong
                    ? "bg-[#d99282] text-ink-black"
                    : isGiven
                    ? "bg-paper-alt font-bold text-ink-black"
                    : "text-ink-primary"
                }`}
              >
                {val ?? ""}
              </button>
            );
          })
        )}
      </div>

      {/* Keypad */}
      <div className="mx-auto max-w-[348px] grid grid-cols-7 gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setCell(n)}
            className="border border-ink-primary bg-paper-alt py-2 font-mono text-base font-bold hover:bg-ink-primary hover:text-paper-base cursor-pointer"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCell(null)}
          className="border border-ink-primary bg-paper-base py-2 font-mono text-xs uppercase hover:bg-accent-press hover:text-paper-base cursor-pointer"
        >
          Clr
        </button>
      </div>
    </div>
  );
}
