import { notFound } from "next/navigation";
import { GamesClient } from "@/components/games/GamesClient";

export const dynamic = "force-dynamic";

export default function GamesPage() {
  if (process.env.NEXT_PUBLIC_ENABLE_GAMES !== "true") {
    notFound();
  }
  return <GamesClient />;
}
