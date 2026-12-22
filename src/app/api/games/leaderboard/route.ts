import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getTodayKey } from "@/lib/puzzles";

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const gameId = searchParams.get("game") || "crowns";
  const puzzleDate = searchParams.get("date") || getTodayKey();

  const sb = getClient();
  if (!sb) return NextResponse.json({ ok: true, scores: [], mode: "local" });

  const { data, error } = await sb
    .from("game_scores")
    .select("id, player_name, solve_seconds, created_at")
    .eq("game_id", gameId)
    .eq("puzzle_date", puzzleDate)
    .order("solve_seconds", { ascending: true })
    .limit(10);

  if (error) return NextResponse.json({ ok: true, scores: [], mode: "pending-sql" });
  return NextResponse.json({ ok: true, scores: data || [], mode: "supabase" });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const gameId = String(body?.gameId || "").slice(0, 20);
    const puzzleDate = String(body?.puzzleDate || getTodayKey()).slice(0, 20);
    const playerName = String(body?.playerName || "").trim().slice(0, 32);
    const solveSeconds = Math.max(1, Math.min(36000, Math.round(Number(body?.solveSeconds || 0))));

    if (!["crowns", "path", "sudoku", "clues"].includes(gameId) || !playerName) {
      return NextResponse.json({ ok: false, error: "Invalid submission" }, { status: 400 });
    }

    const sb = getClient();
    if (!sb) return NextResponse.json({ ok: true, mode: "local" });

    const { error } = await sb.from("game_scores").insert({
      game_id: gameId,
      puzzle_date: puzzleDate,
      player_name: playerName,
      solve_seconds: solveSeconds,
    });

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
