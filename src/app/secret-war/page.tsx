"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const OWNER_EMAIL = "shubhamchaurasia@zohomail.in";

export default function SecretWarGatePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [sending, setSending] = useState(false);

  // If already holding a valid owner session, go straight to /battleworld
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data }) => {
      const activeEmail = data.session?.user?.email?.toLowerCase();
      const expRaw = window.localStorage.getItem("bw_session_exp");
      const validWindow = expRaw ? Date.now() < Number(expRaw) : false;

      if (activeEmail === OWNER_EMAIL && validWindow) {
        router.replace("/battleworld");
      }
    });
  }, [router]);

  const handleRequestLink = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsError(false);

    const cleaned = email.trim().toLowerCase();
    if (cleaned !== OWNER_EMAIL) {
      setIsError(true);
      setMessage("Access denied. Magic links are restricted exclusively to the owner email.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured) {
      setIsError(true);
      setMessage("Supabase is not configured.");
      return;
    }

    setSending(true);
    const redirectTarget = `${window.location.origin}/battleworld`;
    const { error } = await supabase.auth.signInWithOtp({
      email: OWNER_EMAIL,
      options: {
        emailRedirectTo: redirectTarget,
        shouldCreateUser: true,
      },
    });
    setSending(false);

    if (error) {
      setIsError(true);
      setMessage(error.message);
      return;
    }

    // Store fresh 15-min issuance hint (actual session timer starts on arrival in /battleworld)
    window.localStorage.setItem("bw_link_sent_at", String(Date.now()));
    setMessage(
      "Magic link dispatched to shubhamchaurasia@zohomail.in. It opens Battleworld directly and stays active for 15 minutes."
    );
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper-base px-6">
      <div className="w-full max-w-md border-2 border-ink-primary bg-paper-alt p-8 space-y-6">
        <div className="space-y-2 text-center">
          <Lock className="h-6 w-6 text-accent-press mx-auto" />
          <p className="text-pin text-accent-press">SECRET WAR · CLASSIFIED GATE</p>
          <h1 className="font-display text-5xl uppercase text-ink-black leading-none">
            Owner Entry
          </h1>
          <p className="text-xs text-ink-muted leading-relaxed">
            Restricted exclusively to the authorized owner address. Session expires
            automatically after 15 minutes.
          </p>
        </div>

        <form onSubmit={handleRequestLink} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Authorized owner email"
            className="w-full bg-paper-base border border-ink-primary px-3.5 py-2.5 text-sm text-ink-primary outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="w-full bg-ink-primary text-paper-base py-2.5 text-pin font-medium hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
          >
            {sending ? "Dispatching..." : "Send 15-Min Magic Link"}
          </button>
        </form>

        {message && (
          <p
            className={`text-xs text-center leading-relaxed font-medium ${
              isError ? "text-accent-press" : "text-ink-primary"
            }`}
          >
            {message}
          </p>
        )}

        {process.env.NODE_ENV === "development" && (
          <div className="border-t border-ink-primary/25 pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem("bw_dev_preview", "1");
                window.localStorage.setItem("bw_session_exp", String(Date.now() + 15 * 60 * 1000));
                router.push("/battleworld");
              }}
              className="text-pin text-ink-muted hover:text-accent-press underline cursor-pointer"
            >
              Open Localhost Dev Preview (15 Min)
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
