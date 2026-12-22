"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { notFound } from "next/navigation";
import { Trophy, Share2, Check, Flame, Crown, Route, Grid3X3, Sparkles } from "lucide-react";
import { getTodayKey, formatTime } from "@/lib/puzzles";
import { CrownsGame } from "@/components/games/CrownsGame";
import { PathGame } from "@/components/games/PathGame";
import { MiniSudokuGame } from "@/components/games/MiniSudokuGame";
import { ClueGuessGame } from "@/components/games/ClueGuessGame";
import { SiteFooter } from "@/components/ui/SiteFooter";

type GameId = "crowns" | "path" | "sudoku" | "clues";

interface ScoreRow {
  id: string;
  player_name: string;
  solve_seconds: number;
}

const GAMES: { id: GameId; label: string; tag: string; icon: typeof Crown }[] = [
  { id: "crowns", label: "Crowns", tag: "Queens Logic", icon: Crown },
  { id: "path", label: "Path", tag: "Zip Route", icon: Route },
  { id: "sudoku", label: "Mini Sudoku", tag: "6x6 Grid", icon: Grid3X3 },
  { id: "clues", label: "Clue Guess", tag: "Pinpoint AI", icon: Sparkles },
];

export default function GamesPage() {
  if (process.env.NEXT_PUBLIC_ENABLE_GAMES !== "true") {
    notFound();
  }
  return <GamesContent />;
}

function GamesContent() {
  const dateKey = getTodayKey();
  const [activeGame, setActiveGame] = useState<GameId>("crowns");
  const [streak, setStreak] = useState(0);
  const [winBanner, setWinBanner] = useState<{
    gameId: GameId;
    scoreVal: number;
    summary: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Leaderboard
  const [scores, setScores] = useState<ScoreRow[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const savedStreak = Number(window.localStorage.getItem("pp_game_streak") || 0);
    setStreak(savedStreak);
  }, []);

  const loadScores = useCallback(
    async (gameId: GameId) => {
      try {
        const res = await fetch(`/api/games/leaderboard?game=${gameId}&date=${dateKey}`);
        const json = await res.json();
        setScores(Array.isArray(json?.scores) ? json.scores : []);
      } catch {
        setScores([]);
      }
    },
    [dateKey]
  );

  useEffect(() => {
    loadScores(activeGame);
    setWinBanner(null);
    setSubmitted(false);
  }, [activeGame, loadScores]);

  const handleWin = useCallback(
    (gameId: GameId, scoreVal: number, summary: string) => {
      setWinBanner({ gameId, scoreVal, summary });
      const lastDate = window.localStorage.getItem("pp_game_last_win_date");
      if (lastDate !== dateKey) {
        const nextStreak = Number(window.localStorage.getItem("pp_game_streak") || 0) + 1;
        window.localStorage.setItem("pp_game_streak", String(nextStreak));
        window.localStorage.setItem("pp_game_last_win_date", dateKey);
        setStreak(nextStreak);
      }
    },
    [dateKey]
  );

  const handleShare = async () => {
    if (!winBanner) return;
    const text = `${winBanner.summary} | Streak: ${streak}\nPlay daily at ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleScoreSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!winBanner || !playerName.trim()) return;
    try {
      await fetch("/api/games/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: winBanner.gameId,
          puzzleDate: dateKey,
          playerName: playerName.trim(),
          solveSeconds: winBanner.scoreVal,
        }),
      });
      setSubmitted(true);
      loadScores(activeGame);
    } catch {
      // ignore
    }
  };

  const formatScore = (gameId: GameId, val: number) =>
    gameId === "clues" ? `${Math.round(val / 10)}/5 clues` : formatTime(val);

  return (
    <main className="min-h-screen bg-paper-base pt-8">
      <section className="mx-auto max-w-5xl px-4 sm:px-8 pb-24 space-y-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-6">
          <div className="space-y-2">
            <p className="text-pin text-accent-press">DAILY PUZZLES / {dateKey}</p>
            <h1 className="font-display text-5xl sm:text-7xl uppercase leading-none text-ink-black">
              The Break Room
            </h1>
            <p className="text-sm text-ink-muted max-w-xl">
              Quick daily logic games styled like the Sunday paper. Beat today&apos;s board,
              keep your streak alive, and claim the top time.
            </p>
          </div>
          <div className="border-2 border-ink-primary bg-paper-alt px-4 py-2.5 flex items-center gap-2">
            <Flame className="h-4 w-4 text-accent-press" />
            <div>
              <p className="font-display text-3xl leading-none text-ink-black">{streak}</p>
              <p className="text-[9px] font-mono uppercase text-ink-muted">Day Streak</p>
            </div>
          </div>
        </div>

        {/* Game Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-ink-primary">
          {GAMES.map((g) => {
            const Icon = g.icon;
            const active = activeGame === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className={`border-r border-b border-ink-primary p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-ink-primary text-paper-base"
                    : "bg-paper-alt text-ink-primary hover:bg-ink-primary hover:text-paper-base"
                }`}
              >
                <Icon className={`h-4 w-4 mb-2 ${active ? "text-paper-base" : "text-accent-press"}`} />
                <p className="font-editorial font-bold text-xl leading-none">{g.label}</p>
                <p className="text-[10px] font-mono uppercase opacity-70 mt-1">{g.tag}</p>
              </button>
            );
          })}
        </div>

        {/* Active Board + Win Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 border-2 border-ink-primary bg-paper-alt p-6 sm:p-8 space-y-6">
            {activeGame === "crowns" && (
              <CrownsGame
                dateKey={dateKey}
                onWin={(sec, sum) => handleWin("crowns", sec, sum)}
              />
            )}
            {activeGame === "path" && (
              <PathGame
                dateKey={dateKey}
                onWin={(sec, sum) => handleWin("path", sec, sum)}
              />
            )}
            {activeGame === "sudoku" && (
              <MiniSudokuGame
                dateKey={dateKey}
                onWin={(sec, sum) => handleWin("sudoku", sec, sum)}
              />
            )}
            {activeGame === "clues" && (
              <ClueGuessGame
                dateKey={dateKey}
                onWin={(val, sum) => handleWin("clues", val, sum)}
              />
            )}

            {winBanner && (
              <div className="border-2 border-ink-primary bg-paper-base p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-pin text-accent-press">SOLVED</p>
                    <p className="font-editorial font-bold text-2xl">{winBanner.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 bg-ink-primary text-paper-base px-4 py-2 text-pin hover:bg-accent-press cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                    {copied ? "Copied!" : "Share Score"}
                  </button>
                </div>

                {!submitted ? (
                  <form onSubmit={handleScoreSubmit} className="flex flex-wrap gap-2 pt-2 border-t border-ink-primary/25">
                    <input
                      required
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Your name for today's leaderboard"
                      className="flex-1 min-w-[200px] bg-paper-alt border border-ink-primary px-3 py-2 text-sm outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-accent-press text-paper-base px-4 py-2 text-pin hover:bg-ink-primary cursor-pointer"
                    >
                      Post Score
                    </button>
                  </form>
                ) : (
                  <p className="text-xs font-mono text-ink-primary">
                    Score logged to today&apos;s leaderboard!
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Daily Fastest-Time Leaderboard */}
          <aside className="lg:col-span-4 border border-ink-primary bg-paper-alt p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-ink-primary/25 pb-3">
              <Trophy className="h-4 w-4 text-accent-press" />
              <p className="text-pin text-ink-primary">TODAY&apos;S LEADERS</p>
            </div>

            {scores.length === 0 ? (
              <p className="text-xs text-ink-muted leading-relaxed">
                No times posted yet for today. Solve the puzzle and claim #1!
              </p>
            ) : (
              <ol className="space-y-2">
                {scores.map((row, idx) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between border border-ink-primary/30 bg-paper-base px-3 py-2 font-mono text-xs"
                  >
                    <span className="truncate pr-2">
                      <strong className="text-accent-press mr-1.5">#{idx + 1}</strong>
                      {row.player_name}
                    </span>
                    <span className="font-bold shrink-0">
                      {formatScore(activeGame, row.solve_seconds)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
