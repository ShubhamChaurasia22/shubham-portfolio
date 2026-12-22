import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Job-Match Analyzer",
  description:
    "Paste any Job Description to get an instant, honest fit score comparing role requirements against Shubham Chaurasia's 5+ years of SFCC, Next.js 15, and AI experience.",
  alternates: { canonical: "/match" },
  openGraph: {
    title: "AI Job-Match Analyzer | Shubham Chaurasia",
    description: "Paste a JD and see an instant match score, matching projects, and a tailored pitch.",
    images: [
      {
        url: "/api/og?title=JOB%20MATCH%20ANALYZER&subtitle=Paste%20any%20JD%20for%20an%20instant%20fit%20report",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function MatchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
