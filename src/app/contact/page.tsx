"use client";

import { useState, type FormEvent } from "react";
import { Mail, Phone, Copy, Check, Globe, GitBranch, FileDown, Send, Calendar } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getOrCreateVisitorKey } from "@/components/telemetry/VisitorTracker";
import { trackEvent } from "@/lib/analytics";
import { InkGuestbook } from "@/components/ui/InkGuestbook";
import { SiteFooter } from "@/components/ui/SiteFooter";

export default function ContactPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.contact.email);
      setCopiedEmail(true);
      trackEvent("email_copy", { location: "contact_page" });
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setStatus("sending");

    try {
      const visitorKey = await getOrCreateVisitorKey();
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorKey,
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || "Portfolio Inquiry",
          message: message.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      trackEvent("contact_form_submit", {
        subject: subject.trim() || "Portfolio Inquiry",
      });
      setStatus("sent");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-void-deep pt-28">
      <section className="mx-auto max-w-5xl px-6 pb-24 space-y-12">
        <div className="space-y-4">
          <p className="text-pin text-amber-molten">SECTOR 07 · SIGNAL / DISPATCH</p>
          <h1 className="text-brushed-chrome text-5xl sm:text-7xl leading-none">
            Say Hello
          </h1>
          <p className="max-w-xl text-sm sm:text-base text-silver-body leading-relaxed">
            Hiring for a sharp frontend or SFCC role, or have a weird product idea worth
            building? {siteConfig.contact.responseSla}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Direct Channels */}
          <div className="lg:col-span-5 space-y-4">
            <div className="surface-gunmetal p-6 space-y-3">
              <p className="text-pin text-emerald-core">DIRECT EMAIL</p>
              <p className="text-sm sm:text-base text-chrome-hi break-all">
                {siteConfig.contact.email}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-pin text-silver-body hover:border-emerald-core hover:text-emerald-core cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-core" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-pin text-silver-body hover:border-amber-molten hover:text-amber-molten"
                >
                  <Mail className="h-3.5 w-3.5" /> Mail App
                </a>
              </div>
            </div>

            <div className="surface-gunmetal p-6 space-y-2">
              <p className="text-pin text-amber-molten">PHONE</p>
              <a
                href={`tel:${siteConfig.contact.phone}`}
                className="inline-flex items-center gap-2 text-base text-chrome-hi hover:text-amber-molten"
              >
                <Phone className="h-4 w-4 text-amber-molten" />
                {siteConfig.contact.phone}
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={siteConfig.contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="surface-gunmetal p-4 flex items-center gap-2 text-pin text-chrome-hi hover:border-limb-cyan transition-colors"
              >
                <Globe className="h-4 w-4 text-limb-cyan" /> LinkedIn
              </a>
              <a
                href={siteConfig.contact.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="surface-gunmetal p-4 flex items-center gap-2 text-pin text-chrome-hi hover:border-emerald-core transition-colors"
              >
                <GitBranch className="h-4 w-4 text-emerald-core" /> GitHub
              </a>
            </div>

            <a
              href={siteConfig.contact.resumePath}
              download
              className="w-full inline-flex items-center justify-center gap-2 surface-gunmetal p-4 text-pin text-amber-molten hover:border-amber-molten transition-colors"
            >
              <FileDown className="h-4 w-4" /> Download Resume PDF
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={
                  process.env.NEXT_PUBLIC_CAL_15_URL ||
                  process.env.NEXT_PUBLIC_CAL_URL ||
                  "https://cal.com/shubham2201/15min"
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-ink-primary text-paper-base p-4 text-pin hover:bg-accent-press transition-colors"
              >
                <Calendar className="h-4 w-4" /> Book 15-Min Intro
              </a>
              <a
                href={
                  process.env.NEXT_PUBLIC_CAL_30_URL ||
                  "https://cal.com/shubham2201/30min"
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-ink-primary bg-paper-alt text-ink-primary p-4 text-pin hover:bg-ink-primary hover:text-paper-base transition-colors"
              >
                <Calendar className="h-4 w-4" /> Book 30-Min Call
              </a>
            </div>
          </div>

          {/* Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 surface-gunmetal p-7 space-y-4"
          >
            <p className="text-pin text-chrome-hi">SEND A DISPATCH</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name *"
                className="bg-void-deep border border-hairline px-3.5 py-2.5 text-sm text-chrome-hi focus:border-emerald-core outline-none"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email *"
                className="bg-void-deep border border-hairline px-3.5 py-2.5 text-sm text-chrome-hi focus:border-emerald-core outline-none"
              />
            </div>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Role / Project / Idea topic"
              className="w-full bg-void-deep border border-hairline px-3.5 py-2.5 text-sm text-chrome-hi focus:border-emerald-core outline-none"
            />
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about the opportunity, project, or collaboration idea..."
              className="w-full bg-void-deep border border-hairline px-3.5 py-2.5 text-sm text-chrome-hi focus:border-emerald-core outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {status === "sent" && (
                <span className="text-xs text-emerald-core">
                  Signal received! Thanks for reaching out.
                </span>
              )}
              {status === "error" && (
                <span className="text-xs text-amber-molten">
                  Failed to send. Please email me directly above instead.
                </span>
              )}
              {status !== "sent" && status !== "error" && <span />}
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center gap-2 bg-emerald-core text-void-deep px-6 py-2.5 text-pin font-medium hover:bg-chrome-hi transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {status === "sending" ? "Sending..." : "Transmit Signal"}
              </button>
            </div>
          </form>
        </div>

        <InkGuestbook />
      </section>
      <SiteFooter />
    </main>
  );
}
