import Link from "next/link";
import { siteConfig } from "@/config/site";
import { DailyQuote } from "@/components/ui/DailyQuote";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink-primary bg-paper-alt">
      <div className="mx-auto flex max-w-7xl flex-col px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-editorial italic font-semibold text-xl text-ink-primary">
            {siteConfig.owner.fullName}
          </p>
          <p className="text-xs text-ink-muted max-w-md">
            Full-Stack SFCC Developer and Founder of PicSzn. Anonymous visit counts
            only, zero creepy tracking scripts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-pin text-ink-primary">
          <Link href="/" className="hover:text-accent-press transition-colors">
            Home
          </Link>
          <Link href="/projects" className="hover:text-accent-press transition-colors">
            Projects
          </Link>
          <Link href="/story" className="hover:text-accent-press transition-colors">
            Story
          </Link>
          <Link href="/match" className="hover:text-accent-press transition-colors">
            JD Match
          </Link>
          <Link href="/about" className="hover:text-accent-press transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-accent-press transition-colors">
            Contact
          </Link>
        </div>
        </div>
        <DailyQuote />
      </div>
    </footer>
  );
}
