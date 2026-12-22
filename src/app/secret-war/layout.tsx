import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Restricted",
  robots: { index: false, follow: false },
};

export default function SecretWarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
