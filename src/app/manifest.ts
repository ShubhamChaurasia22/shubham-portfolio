import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shubham Chaurasia | SFCC & Full-Stack Portfolio",
    short_name: "Shubham C.",
    description:
      "Full-Stack SFCC Developer (5+ years) and Founder of PicSzn. Case studies across PopSockets, Stanley Black & Decker, Richemont, Build-A-Bear, PicSzn, and Octo.",
    start_url: "/",
    display: "standalone",
    background_color: "#d3cbc2",
    theme_color: "#1d1d1b",
    icons: [
      {
        src: "/images/shubham-profile.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}
