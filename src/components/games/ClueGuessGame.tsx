"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Sparkles, Send } from "lucide-react";

interface PinpointData {
  dateKey: string;
  category: string;
  clues: string[];
  aliases: string[];
  source: string;
}

export function ClueGuessGame({
  dateKey,
  onWin,
}: {
  dateKey: string;
  onWin: (scoreVal: number, summary: string) => void;
}) {
  const [puzzle, setPuzzle] = useState<PinpointData | null>(null);
  const [revealed, setRevealed] = useState(1);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState<string[]>([]);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");

  useEffect(() => {
    fetch("/api/games/pinpoint")
      .then((r) => r.json())
      .then((d) => setPuzzle(d))
      .catch(() => {});
  }, []);

  if (!puzzle) {
    return (
      <div className="p-8 text-center text-pin text-ink-muted animate-pulse">
        Loading today&apos;s clue puzzle...
      </div>
    );
  }

  const submitGuess = (e: FormEvent) => {
    e.preventDefault();
    if (status !== "playing" || !guess.trim()) return;
    const g = guess.trim().toLowerCase();
    const accepted = [puzzle.category.toLowerCase(), ...(puzzle.aliases || [])];
    const hit = accepted.some((a) => g === a || a.includes(g) || g.includes(a));

    setAttempts((prev) => [...prev, guess.trim()]);
    setGuess("");

    if (hit) {
      setStatus("won");
      onWin(revealed * 10, `Clue Guess ${dateKey} solved in ${revealed}/5 clues!`);
    } else if (revealed < 5) {
      setRevealed((r) => r + 1);
    } else {
      setStatus("lost");
    }
  };

  return (
    <div className="space-y-4 mx-auto max-w-md">
      <div className="flex items-center justify-between text-pin">
        <span className="text-accent-press inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> {puzzle.source === "groq" ? "GROQ DAILY" : "DAILY"} CLUES
        </span>
        <span className="text-ink-muted">CLUE {revealed} / 5</span>
      </div>

      <div className="space-y-2">
        {puzzle.clues.map((clue, i) => {
          const isShown = i < revealed || status !== "playing";
          return (
            <div
              key={i}
              className={`border border-ink-primary p-3 font-mono text-sm flex items-center justify-between ${
                isShown ? "bg-paper-alt text-ink-black font-bold" : "bg-paper-base text-ink-muted"
              }`}
            >
              <span>0{i + 1}</span>
              <span>{isShown ? clue.toUpperCase() : "LOCKED"}</span>
            </div>
          );
        })}
      </div>

      {status === "playing" ? (
        <form onSubmit={submitGuess} className="flex gap-2">
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Guess the common category..."
            className="flex-1 bg-paper-base border border-ink-primary px-3 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="bg-ink-primary text-paper-base px-4 py-2 text-pin hover:bg-accent-press cursor-pointer inline-flex items-center gap-1"
          >
            <Send className="h-3.5 w-3.5" /> Guess
          </button>
        </form>
      ) : (
        <div className="border-2 border-ink-primary bg-paper-alt p-4 text-center space-y-1">
          <p className="text-pin text-accent-press">
            {status === "won" ? `NAILED IT IN ${revealed}/5 CLUES!` : "BETTER LUCK TOMORROW"}
          </p>
          <p className="font-display text-3xl uppercase text-ink-black">
            Answer: {puzzle.category}
          </p>
        </div>
      )}

      {attempts.length > 0 && (
        <p className="text-[11px] font-mono text-ink-muted">
          Guesses: {attempts.join(", ")}
        </p>
      )}
    </div>
  );
}
