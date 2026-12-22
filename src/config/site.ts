export interface SiteLink {
  label: string;
  href: string;
  external: boolean;
  kind: "social" | "code" | "email" | "resume";
}

export interface NavItem {
  label: string;
  href: string;
  code: string;
  patchName?: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    subtitle: string;
    tagline: string;
    version: string;
  };
  owner: {
    fullName: string;
    displayTitle: string;
    shortRole: string;
    role: string;
    experienceYears: string;
    location: string;
    availability: string;
    bioShort: string;
    philosophy: string;
  };
  contact: {
    email: string;
    phone: string;
    linkedinUrl: string;
    githubUsername: string;
    githubUrl: string;
    responseSla: string;
    resumePath: string;
  };
  nav: NavItem[];
  links: SiteLink[];
  routes: {
    home: string;
    projects: string;
    about: string;
    contact: string;
  };
}

const githubUsername = process.env.NEXT_PUBLIC_GITHUB_USERNAME ?? "shubhamchaurasia22";

export const siteConfig: SiteConfig = {
  brand: {
    name: "Shubham Chaurasia",
    subtitle: "Paper Portfolio",
    tagline:
      "Full-Stack SFCC Developer (5+ years) and Founder of PicSzn. I build fast e-commerce storefronts, Next.js apps, and practical AI products that real people actually use.",
    version: "v1.0.0",
  },
  owner: {
    fullName: "Shubham Chaurasia",
    displayTitle: "SHUBHAM CHAURASIA",
    shortRole: "Full-Stack SFCC Engineer & Founder of PicSzn",
    role: "Full-Stack SFCC Developer (5+ Years) | Founder of PicSzn | React, Next.js & AI Systems",
    experienceYears: "5 Years",
    location: "India (Remote / Global)",
    availability: "Open to senior frontend / SFCC roles and fun product collabs",
    bioShort:
      "I am a Full-Stack SFCC Developer with 5+ years of shipping real storefronts and the founder of PicSzn (4K+ active users). I care about fast pages, clean architecture, and fixing bugs at the root instead of hiding them under one more CSS patch.",
    philosophy:
      "Find the real bottleneck once, fix it properly, and build things that load fast enough that users never notice the engineering.",
  },
  contact: {
    email: "shubhamchaurasia@zohomail.in",
    phone: "+91-8577974733",
    linkedinUrl: "https://www.linkedin.com/in/shubham2201",
    githubUsername,
    githubUrl: `https://github.com/${githubUsername}`,
    responseSla: "Usually within 24 hours (faster than a slow checkout page)",
    resumePath: "/api/resume",
  },
  nav: [
    { label: "Home", href: "/", code: "00" },
    { label: "Projects", href: "/projects", code: "01" },
    { label: "Story", href: "/story", code: "02" },
    { label: "JD Match", href: "/match", code: "03" },
    { label: "About", href: "/about", code: "04" },
    { label: "Contact", href: "/contact", code: "05" },
  ],
  links: [
    {
      label: "GitHub",
      href: `https://github.com/${githubUsername}`,
      external: true,
      kind: "code",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/shubham2201",
      external: true,
      kind: "social",
    },
    {
      label: "Email",
      href: "mailto:shubhamchaurasia@zohomail.in",
      external: false,
      kind: "email",
    },
    {
      label: "Resume PDF",
      href: "/resume/shubham-chaurasia-resume.pdf",
      external: false,
      kind: "resume",
    },
  ],
  routes: {
    home: "/",
    projects: "/projects",
    about: "/about",
    contact: "/contact",
  },
};
