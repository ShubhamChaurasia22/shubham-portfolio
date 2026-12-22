import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { SiteNav } from "@/components/ui/SiteNav";
import { VisitorTracker } from "@/components/telemetry/VisitorTracker";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { RouteProgress } from "@/components/ui/RouteProgress";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ResumeAskDrawer } from "@/components/ui/ResumeAskDrawer";
import { JsonLd } from "@/components/seo/JsonLd";

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    default: "Shubham Chaurasia | Full-Stack SFCC Developer & Founder of PicSzn",
    template: "%s | Shubham Chaurasia",
  },
  description: siteConfig.brand.tagline,
  keywords: [
    "Shubham Chaurasia",
    "SFCC Developer",
    "Salesforce Commerce Cloud Developer",
    "SFRA Developer",
    "PWA Kit Developer",
    "Full-Stack Frontend Engineer",
    "Next.js Developer India",
    "React TypeScript Engineer",
    "Founder of PicSzn",
    "PopSockets SFCC",
    "Core Web Vitals Optimization",
    "Page Designer SFCC",
    "OCAPI SCAPI Developer",
    "E-Commerce Frontend Lead",
  ],
  authors: [{ name: siteConfig.owner.fullName, url: baseUrl }],
  creator: siteConfig.owner.fullName,
  publisher: siteConfig.owner.fullName,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  metadataBase: new URL(baseUrl),
  openGraph: {
    title: "Shubham Chaurasia | Full-Stack SFCC Developer & Founder of PicSzn",
    description: siteConfig.brand.tagline,
    url: baseUrl,
    siteName: "Shubham Chaurasia Portfolio",
    locale: "en_US",
    type: "website",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Shubham Chaurasia Portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shubham Chaurasia | Full-Stack SFCC Developer & Founder of PicSzn",
    description: siteConfig.brand.tagline,
    images: ["/api/og"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#d3cbc2",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper-base text-ink-primary font-sans antialiased">
        <JsonLd />
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <Script
            defer
            src={process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js"}
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        )}
        <SmoothScroll />
        <RouteProgress />
        <VisitorTracker />
        <SiteNav />
        {children}
        <CommandPalette />
        <ResumeAskDrawer />
      </body>
    </html>
  );
}
