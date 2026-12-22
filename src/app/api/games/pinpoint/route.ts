import { NextResponse } from "next/server";
import { getTodayKey } from "@/lib/puzzles";

export const revalidate = 86400; // Same daily clue puzzle for everyone each UTC day

interface CluePuzzle {
  category: string;
  clues: [string, string, string, string, string];
  aliases: string[];
}

const FALLBACK_PUZZLES: CluePuzzle[] = [
  {
    category: "Coffee",
    clues: ["Beans", "Filter", "Roast", "Espresso", "Morning"],
    aliases: ["coffee", "cafe", "espresso"],
  },
  {
    category: "Browser",
    clues: ["Tab", "Cache", "Cookie", "Console", "Bookmark"],
    aliases: ["browser", "web browser", "chrome"],
  },
  {
    category: "Git",
    clues: ["Branch", "Commit", "Merge", "Stash", "Rebase"],
    aliases: ["git", "version control", "github"],
  },
  {
    category: "Newspaper",
    clues: ["Column", "Ink", "Masthead", "Deadline", "Broadsheet"],
    aliases: ["newspaper", "paper", "press"],
  },
];

export async function GET() {
  const dateKey = getTodayKey();
  const groqKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

  if (groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 300,
          messages: [
            {
              role: "system",
              content:
                'Return ONLY valid JSON: {"category":"SingleWordOrShortPhrase","clues":["clue1","clue2","clue3","clue4","clue5"]}. Make it a clever LinkedIn Pinpoint-style word association puzzle where clue1 is vague and clue5 is obvious. Date seed: ' +
                dateKey,
            },
            { role: "user", content: "Generate today's 5-clue puzzle." },
          ],
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content?.trim() || "";
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed?.category && Array.isArray(parsed?.clues) && parsed.clues.length === 5) {
            return NextResponse.json({
              dateKey,
              category: String(parsed.category),
              clues: parsed.clues.map(String),
              aliases: [String(parsed.category).toLowerCase()],
              source: "groq",
            });
          }
        }
      }
    } catch {
      // Fallback below
    }
  }

  const dayNum = parseInt(dateKey.replace(/-/g, ""), 10) || 0;
  const pick = FALLBACK_PUZZLES[dayNum % FALLBACK_PUZZLES.length];
  return NextResponse.json({
    dateKey,
    ...pick,
    source: "archive",
  });
}
