import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Book a Call",
  description:
    "Get in touch with Shubham Chaurasia for Senior SFCC / Frontend roles, product collaborations, or consulting. Direct email, phone, inquiry form, and 15-min / 30-min Cal.com booking.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact & Book a Call | Shubham Chaurasia",
    description:
      "Email, phone, quick dispatch form, and 15-min / 30-min Cal.com intro calls.",
    images: [
      {
        url: "/api/og?title=SAY%20HELLO&subtitle=Book%20a%2015-min%20or%2030-min%20call%20or%20send%20a%20dispatch",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
