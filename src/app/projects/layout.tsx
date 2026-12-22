import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects & Enterprise SFCC Case Studies",
  description:
    "Explore Shubham Chaurasia's personal builds (PicSzn with 4K+ active users, Octo scheduling HR app) and enterprise Salesforce Commerce Cloud storefronts (PopSockets, Stanley Black & Decker, Richemont, Build-A-Bear, Wacky Willy, Fairliar, G/FORE & Peter Millar).",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects & Enterprise SFCC Case Studies | Shubham Chaurasia",
    description:
      "Case studies spanning SFCC, SFRA, PWA Kit, Next.js 15, AI platforms, and Core Web Vitals.",
    images: [
      {
        url: "/api/og?title=PROJECTS%20ARCHIVE&subtitle=PicSzn%2C%20Octo%20%26%20Enterprise%20SFCC%20Storefronts",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
