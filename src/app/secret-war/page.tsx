"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const OWNER_EMAIL = "shubhamchaurasia@zohomail.in";
const SESSION_WINDOW_MS = 15 * 60 * 1000;

export default function SecretWarGatePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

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

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsError(false);

    const cleaned = email.trim().toLowerCase();
    if (cleaned !== OWNER_EMAIL) {
      setIsError(true);
      setMessage("Access denied. Login is restricted exclusively to the owner email.");
      return;
    }

    if (!password) {
      setIsError(true);
      setMessage("Please enter your password.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured) {
      setIsError(true);
      setMessage("Supabase is not configured.");
      return;
    }

    setSigningIn(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: OWNER_EMAIL,
      password,
    });
    setSigningIn(false);

    if (error) {
      setIsError(true);
      setMessage(error.message);
      return;
    }

    if (data.user?.email?.toLowerCase() !== OWNER_EMAIL) {
      await supabase.auth.signOut();
      setIsError(true);
      setMessage("Access denied.");
      return;
    }

    window.localStorage.setItem("bw_session_exp", String(Date.now() + SESSION_WINDOW_MS));
    router.replace("/battleworld");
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

        <form onSubmit={handleLogin} className="space-y-3.5">
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Authorized owner email"
            className="w-full bg-paper-base border border-ink-primary px-3.5 py-2.5 text-sm text-ink-primary outline-none focus:border-accent-press"
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-paper-base border border-ink-primary px-3.5 py-2.5 pr-10 text-sm text-ink-primary outline-none focus:border-accent-press"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={signingIn}
            className="w-full bg-ink-primary text-paper-base py-2.5 text-pin font-medium hover:bg-accent-press transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingIn ? "Verifying..." : "Enter Battleworld"}
          </button>
        </form>

        {message && (
          <p
            className={`text-xs text-center leading-relaxed font-medium ${isError ? "text-accent-press" : "text-ink-primary"
              }`}
          >
            {message}
          </p>
        )}

        <p className="text-[11px] text-ink-muted text-center leading-relaxed">
          Set or reset your password inside Supabase Dashboard → Authentication → Users.
        </p>

        {process.env.NODE_ENV === "development" && (
          <div className="border-t border-ink-primary/25 pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem("bw_dev_preview", "1");
                window.localStorage.setItem("bw_session_exp", String(Date.now() + SESSION_WINDOW_MS));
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
