import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Battleworld",
  robots: { index: false, follow: false },
};

export default function BattleworldLayout({ children }: { children: React.ReactNode }) {
  return children;
}
