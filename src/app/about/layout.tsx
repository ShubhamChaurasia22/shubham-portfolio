import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About & Experience Timeline",
  description:
    "Career timeline, technical skills matrix, AI tools, Salesforce AI Associate certificate, High Climb Award, and live GitHub & WakaTime coding telemetry for Shubham Chaurasia (PopSockets, HCL Tech, Merkle).",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About & Experience Timeline | Shubham Chaurasia",
    description:
      "5+ years across Merkle, HCL Tech, and PopSockets. SFCC, React, Next.js 15, and AI automation.",
    images: [
      {
        url: "/api/og?title=ABOUT%20%26%20EXPERIENCE&subtitle=PopSockets%20%C2%B7%20HCL%20Tech%20%C2%B7%20Merkle%20(5%2B%20Years)",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
