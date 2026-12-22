import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { SiteNav } from "@/components/ui/SiteNav";
import { VisitorTracker } from "@/components/telemetry/VisitorTracker";
import { AnalyticsTracker } from "@/components/telemetry/AnalyticsTracker";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { RouteProgress } from "@/components/ui/RouteProgress";
import { GlobalOverlays } from "@/components/ui/GlobalOverlays";
import { BackToTop } from "@/components/ui/BackToTop";
import { JsonLd } from "@/components/seo/JsonLd";

function resolveBaseUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.imshubham.in")
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\/$/, "");
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(normalized);
  } catch {
    return new URL("https://www.imshubham.in");
  }
}

const metadataBaseUrl = resolveBaseUrl();
const baseUrl = metadataBaseUrl.origin;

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
    types: {
      "application/rss+xml": "/feed.xml",
      "application/feed+json": "/feed.json",
    },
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
  metadataBase: metadataBaseUrl,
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
  appleWebApp: {
    capable: true,
    title: "Shubham Chaurasia",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d3cbc2" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1d1b" },
  ],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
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
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        )}
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_GTM_ID}');`}
          </Script>
        )}
        {process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID && (
          <Script id="clarity-init" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID}");`}
          </Script>
        )}
        <SmoothScroll />
        <RouteProgress />
        <VisitorTracker />
        <AnalyticsTracker />
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${process.env.NEXT_PUBLIC_GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <SiteNav />
        {children}
        <GlobalOverlays />
        <BackToTop />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
