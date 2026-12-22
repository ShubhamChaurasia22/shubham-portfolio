import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career Story | Broadsheet Timeline",
  description:
    "Interactive horizontal scrollytelling chronicle of Shubham Chaurasia's journey from Merkle to HCL Tech, PopSockets, and founding PicSzn.",
  alternates: { canonical: "/story" },
  openGraph: {
    title: "Career Story | Shubham Chaurasia",
    description: "Merkle, HCL Tech, PopSockets, and PicSzn in an interactive broadsheet edition.",
    images: [
      {
        url: "/api/og?title=CAREER%20STORY&subtitle=Merkle%20%C2%B7%20HCL%20Tech%20%C2%B7%20PopSockets%20%C2%B7%20PicSzn",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function StoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
