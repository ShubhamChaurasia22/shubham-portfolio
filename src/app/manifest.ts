import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shubham Chaurasia | Paper Portfolio",
    short_name: "Shubham C.",
    description:
      "Full-Stack SFCC Developer (5+ years) and Founder of PicSzn. Case studies across PopSockets, Stanley Black & Decker, Richemont, Build-A-Bear, PicSzn, and Octo.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#d3cbc2",
    theme_color: "#d3cbc2",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
