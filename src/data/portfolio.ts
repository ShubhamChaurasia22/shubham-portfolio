export type ProjectCategory = "all" | "personal" | "sfcc" | "fullstack" | "ai" | "webgl";

export interface FeatureChartMetric {
  label: string;
  value: number; // 0-100 visual bar scale
  display: string;
  tone: "emerald" | "cyan" | "amber" | "chrome";
}

export interface ResumeProject {
  slug: string;
  name: string;
  subtitle: string;
  ownership: "personal" | "enterprise";
  category: Exclude<ProjectCategory, "all" | "personal">;
  clientOrOrg: string;
  period: string;
  role: string;
  impactBadge?: string;
  image?: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  features?: string[];
  metrics?: FeatureChartMetric[];
  stack: string[];
  featured: boolean;
  nda?: boolean;
  accent: "emerald" | "amber" | "cyan" | "chrome";
  liveUrl: string;
  repoUrl?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  stack: string[];
  highlights: string[];
  accent: "emerald" | "amber" | "cyan";
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const impactMetrics = [
  { value: "5+", label: "Years Experience", detail: "SFCC, React & Next.js" },
  { value: "4K+", label: "Active Users on PicSzn", detail: "Live AI prompt platform" },
  { value: "2+", label: "Ideas in Progress", detail: "Solving real-life problems" },
  { value: "12+", label: "Enterprise Sites", detail: "Global SFRA & PWA Kit" },
];

export const projects: ResumeProject[] = [
  /* ===================== PERSONAL & FLAGSHIP BUILDS ===================== */
  {
    slug: "picszn",
    name: "PicSzn",
    subtitle: "AI-Powered Prompt Discovery Platform & CMS",
    ownership: "personal",
    category: "ai",
    clientOrOrg: "Personal Flagship Project",
    period: "2025 to 2026",
    role: "Creator, Architect & Full-Stack Developer",
    impactBadge: "SEO / AEO / GEO + AI",
    image: "/images/projects/picszn.svg",
    summary:
      "Scalable AI-powered prompt discovery platform architected on Next.js 15, React 19, Supabase, PostgreSQL, and Cloudinary with SSR/ISR, a zero-redeploy centralized admin panel, GA4 + Google Search Console dashboards, and Gemini AI insights.",
    challenge:
      "Operating a fast-growing prompt library with live SEO metadata, traffic visibility, and AI content insights without touching code or triggering redeployments for every update.",
    solution:
      "Built a full-stack Next.js 15 platform backed by PostgreSQL/Supabase and Cloudinary, featuring an integrated admin CMS connected directly to GA4, GSC API, and Gemini AI for trend analysis and automated SEO/AEO/GEO optimization.",
    highlights: [
      "Architected full-stack SSR/ISR platform using Next.js 15, React 19, TypeScript, Supabase, PostgreSQL, and Cloudinary.",
      "Developed backend API routes and server-side functionality for content management, analytics, SEO automation, and admin operations.",
      "Built centralized admin panel to automate content, SEO, scripts, analytics, and site ops in real time without code changes or redeployment.",
      "Integrated Google Analytics (GA4) and Google Search Console API inside the admin dashboard for centralized traffic, engagement & search visibility.",
      "Implemented Gemini AI-powered recommendations and analytics insights identifying performance trends and content opportunities.",
      "Optimized for SEO, AEO, GEO, and Core Web Vitals via structured data, metadata automation, internal linking, lazy loading, image optimization, and Cloudflare caching.",
    ],
    features: [
      "Zero-Redeploy Admin CMS",
      "GA4 Live Telemetry Integration",
      "Google Search Console API",
      "Gemini AI Trend Insights",
      "SSR / ISR Edge Caching",
      "Cloudinary Media Pipeline",
      "Automated SEO / AEO / GEO",
      "Structured Schema Markup",
    ],
    metrics: [
      { label: "SSR / ISR Architecture", value: 96, display: "96 / 100", tone: "emerald" },
      { label: "SEO / AEO / GEO Readiness", value: 94, display: "94 / 100", tone: "cyan" },
      { label: "Admin Automation Coverage", value: 90, display: "90%", tone: "amber" },
      { label: "AI Analytics Integration", value: 88, display: "Gemini AI", tone: "emerald" },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Supabase",
      "Cloudinary",
      "Gemini AI",
      "GA4",
      "GSC API",
      "Cloudflare",
    ],
    featured: true,
    accent: "emerald",
    liveUrl: "https://www.picszn.com",
    repoUrl: "https://github.com/shubhamchaurasia22",
  },
  {
    slug: "octo",
    name: "Octo",
    subtitle: "Enterprise Scheduling & Core HR Platform",
    ownership: "personal",
    category: "fullstack",
    clientOrOrg: "Personal / Enterprise Architecture",
    period: "2025 to 2026",
    role: "Frontend Architect & UI Engineer",
    impactBadge: "Real-Time Scheduling",
    image: "/images/projects/octo.svg",
    summary:
      "Enterprise scheduling and Core HR platform pairing Java REST APIs with a Next.js 15 & React 19 frontend using TanStack Query for real-time dashboards, performance metrics, license capacity tracking, and interactive booking timelines.",
    challenge:
      "Rendering dense interactive candidate interview timelines, capacity charts, and multi-step scheduling forms with strict type safety, accessibility, and zero UI lag.",
    solution:
      "Engineered a responsive, accessible UI combining TanStack Query caching, Radix UI primitives, Framer Motion transitions, and end-to-end validated forms using React Hook Form and Zod.",
    highlights: [
      "Integrated Java REST APIs with Next.js 15 frontend via TanStack Query for real-time dashboards, performance metrics, and license capacity tracking.",
      "Engineered interactive booking timelines, scheduling workflows, and charting systems for candidate interviews, meetings, and public scheduling links.",
      "Built responsive, accessible UI with React 19, TypeScript, Tailwind CSS, Radix UI, and Framer Motion.",
      "Implemented type-safe form validation and backend synchronization using React Hook Form and Zod.",
    ],
    features: [
      "Interactive Booking Timelines",
      "Candidate Interview Workflows",
      "Public Scheduling Links",
      "Real-Time License Capacity Charts",
      "Performance Metrics Dashboards",
      "Java REST + TanStack Query Sync",
      "Radix UI Accessible Primitives",
      "React Hook Form + Zod Validation",
    ],
    metrics: [
      { label: "Booking & Timeline Flows", value: 95, display: "Multi-View", tone: "cyan" },
      { label: "Type Safety (TS + Zod)", value: 100, display: "100%", tone: "emerald" },
      { label: "Accessibility (Radix UI)", value: 92, display: "WCAG Ready", tone: "chrome" },
      { label: "Query Cache Efficiency", value: 89, display: "TanStack Q", tone: "amber" },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "TanStack Query",
      "Radix UI",
      "Framer Motion",
      "React Hook Form",
      "Zod",
      "Java REST",
      "CI/CD",
    ],
    featured: true,
    accent: "cyan",
    liveUrl: "https://octo-pink-mu.vercel.app/",
    repoUrl: "https://github.com/shubhamchaurasia22",
  },
  {
    slug: "byop",
    name: "BYOP",
    subtitle: "Bring Your Own Pharmacy · Counter QR & Compliance SaaS (Beta)",
    ownership: "personal",
    category: "fullstack",
    clientOrOrg: "Ongoing Personal SaaS (Public Beta)",
    period: "2026 · Public Beta",
    role: "Founder, Architect & Full-Stack Developer",
    impactBadge: "Pan-India · Beta v1",
    image: "/images/projects/byop.svg",
    summary:
      "Pan-India pharmacy website builder, counter QR register, and regulatory compliance SaaS for retail chemists and hospital pharmacies. Syncs Marg ERP, Busy, or Tally exports into inspection-ready Form 20/21 drug license disclosures, registered pharmacist verification, and live PTR/PTC rate transparency.",
    challenge:
      "Retail chemists and hospital pharmacies in India struggle with manual Drug Inspector compliance checks (Form 20/21 display, pharmacist presence proof, DPDP 2023 privacy) and offline-only billing ERPs like Marg, Busy, and Tally.",
    solution:
      "Built a zero-friction SaaS studio where any retail or hospital pharmacy can launch an inspection-ready storefront and counter QR register in minutes, complete with automated 15-point compliance checklists and ERP stock/rate export syncing.",
    highlights: [
      "Built counter QR register & live storefront generator tailored for Indian retail chemists and hospital pharmacies.",
      "Automated Form 20 & Form 21 Drug License disclosure and Registered Pharmacist verification pages.",
      "Designed Marg ERP, Busy, and Tally stock/PTR-PTC rate export sync to protect retail margins and show live stock.",
      "Shipped built-in 15-point Drug Inspector readiness checklist, Pan-India compliance guide, and DPDP 2023 privacy templates.",
    ],
    features: [
      "Form 20 / Form 21 QR Display",
      "Registered Pharmacist Verification",
      "Marg ERP / Busy / Tally Sync",
      "Hospital Pharmacy PTR / PTC Rates",
      "15-Point Inspection Checklist",
      "Pan-India Compliance Guide",
      "DPDP 2023 Privacy & Grievance Pages",
      "Instant Storefront Builder (Beta)",
    ],
    metrics: [
      { label: "Compliance Checklist", value: 100, display: "15-Point Ready", tone: "emerald" },
      { label: "ERP Export Support", value: 92, display: "Marg / Busy / Tally", tone: "cyan" },
      { label: "Pan-India Beta", value: 88, display: "Public Beta v1", tone: "amber" },
      { label: "Counter QR Speed", value: 96, display: "< 1s Scan", tone: "emerald" },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "JSON-LD SEO",
      "DPDP 2023",
      "Vercel",
    ],
    featured: true,
    accent: "emerald",
    liveUrl: "https://byop-beige.vercel.app/",
    repoUrl: "https://github.com/shubhamchaurasia22",
  },
  {
    slug: "open-corporate-skills",
    name: "Open Corporate Skills",
    subtitle: "51 Production-Ready Agent Skills (Claude, Codex, Antigravity & Cursor)",
    ownership: "personal",
    category: "ai",
    clientOrOrg: "Open-Source AI Tooling (Apache 2.0)",
    period: "2026 · Open Source",
    role: "Creator & Maintainer",
    impactBadge: "51 Agent Skills · OSS",
    image: "/images/projects/open-corporate-skills.svg",
    summary:
      "Open-source library of 51 production-grade, read-only Agent Skills (SKILL.md) built for engineering and corporate teams using Claude, Codex, Antigravity, and Cursor. Covers back-from-leave catch-up, inbox triage, ownership graphs, notice-period KT, and new-joinee ramp-up with prompt-injection defense.",
    challenge:
      "Generic AI prompts break in real corporate workflows when Jira is disconnected, OAuth tokens expire, Slack/Email duplicate the same thread, or untrusted tickets attempt prompt injection.",
    solution:
      "Engineered 51 standardized SKILL.md modules with parallel read-only collectors, graceful degradation, cross-source deduplication, zero-fabrication citation rules, and strict human-in-the-loop draft approval.",
    highlights: [
      "Authored 51 production-ready SKILL.md workflows compatible with Claude, Codex, Antigravity, and Cursor.",
      "Enforced Read-Only by Default architecture: skills prepare exact draft replies/tickets for human approval and never mutate external systems autonomously.",
      "Built prompt-injection defenses treating external emails, Jira tickets, PR comments, and transcripts strictly as untrusted data.",
      "Implemented parallel multi-tool collection (Jira, Linear, GitHub, Slack, Gmail, Confluence, Notion) with cross-source deduplication and graceful fallback.",
    ],
    features: [
      "51 Production SKILL.md Modules",
      "Read-Only by Default Safety",
      "Prompt-Injection Defense",
      "Parallel Multi-Tool Collection",
      "Cross-Source Deduplication",
      "Back-From-Leave Catch-Up",
      "Inbox Triage & Notice-Period KT",
      "1-Command Symlink Installer",
    ],
    metrics: [
      { label: "Production Skills", value: 100, display: "51 Skills", tone: "emerald" },
      { label: "Agent Compatibility", value: 96, display: "Claude / Codex / Cursor", tone: "cyan" },
      { label: "Safety Posture", value: 100, display: "Read-Only Default", tone: "amber" },
      { label: "Open License", value: 100, display: "Apache 2.0", tone: "emerald" },
    ],
    stack: [
      "Agent Skills (SKILL.md)",
      "Claude",
      "Codex",
      "Antigravity",
      "Cursor",
      "Prompt Engineering",
      "Security Guardrails",
      "Open Source",
    ],
    featured: true,
    accent: "amber",
    liveUrl: "https://github.com/ShubhamChaurasia22/open-corporate-skills",
    repoUrl: "https://github.com/ShubhamChaurasia22/open-corporate-skills",
  },

  /* ===================== ENTERPRISE & CLIENT STOREFRONTS ===================== */
  {
    slug: "popsockets",
    name: "PopSockets",
    subtitle: "Global SFCC Storefront, Conversion Flyouts & Merchandising Systems",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "PopSockets",
    period: "Sept 2025 to Present",
    role: "SFCC Developer / Senior Frontend Contributor",
    impactBadge: "9+ Core Features",
    image: "/images/projects/popsockets.svg",
    summary:
      "Engineered core revenue-driving merchandising and discovery systems across PopSockets global SFCC storefronts: including Filter Flyout, Search Flyout, Bundle Journey, Build Your Kit, Product Set, Pre-Purchase & Post-Purchase Upsells, Product Recommendations, CYO, Weglot localization, and Core Web Vitals optimization.",
    challenge:
      "Scaling rich interactive product customizers, upsell funnels, and multi-locale storefronts while keeping LCP, CLS, accessibility, and production stability rock solid.",
    solution:
      "Built reusable SFRA/React/Page Designer modules wired into custom controllers and OCAPI endpoints, tuned asset delivery across Home/PLP/PDP, and integrated Weglot cleanly end-to-end.",
    highlights: [
      "Built and enhanced Filter Flyout and Search Flyout / New Search experiences for faster high-intent product discovery.",
      "Delivered Bundle Journey, Build Your Kit, Product Set, and CYO (Create Your Own) merchandising flows.",
      "Engineered Pre-Purchase Upsell, Post-Purchase Upsell, and Product Recommendation modules to lift AOV and conversion.",
      "Implemented complete Weglot multilingual integration (frontend + backend) for cross-locale shopping.",
      "Improved Core Web Vitals (LCP, CLS) via lazy loading, image optimization, and render-blocking resource reduction across Home, PLP & PDP.",
      "Built reusable Page Designer components and customizable banners making merchandising updates much faster.",
      "Resolved WCAG accessibility, console, SEO, and production issues while leading frontend code reviews.",
    ],
    features: [
      "Filter Flyout",
      "Search Flyout / New Search",
      "Bundle Journey",
      "Build Your Kit",
      "Product Set",
      "Pre-Purchase Upsell",
      "Post-Purchase Upsell",
      "Product Recommendation",
      "CYO (Create Your Own)",
      "Weglot Multi-Language",
      "Page Designer Components",
      "CWV (LCP / CLS) Optimization",
    ],
    stack: [
      "SFCC",
      "Demandware",
      "SFRA",
      "React.js",
      "Node.js",
      "OCAPI",
      "ISML",
      "Page Designer",
      "Weglot",
      "Google Analytics",
      "CI/CD",
      "Figma",
    ],
    featured: true,
    accent: "amber",
    liveUrl: "https://www.popsocket.com",
  },
  {
    slug: "stanley-black-and-decker",
    name: "Stanley Black & Decker",
    subtitle: "eDealer Platform & 12-Site Optimization",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "HCL Tech",
    period: "Aug 2024 to Sept 2025",
    role: "Consultant / Frontend Lead",
    impactBadge: "+14% Monthly Rev",
    image: "/images/projects/stanley-black-and-decker.svg",
    summary:
      "Built eDealer functionality from scratch and optimized 12 enterprise storefronts, including a warranty module and cart flyout driving a 14% monthly revenue increase.",
    challenge:
      "Delivering consistent, scalable storefront enhancements across 12 sites while reducing friction inside high-intent purchase and warranty flows.",
    solution:
      "Engineered modular SFRA/React components, streamlined warranty & cart flyout UX, and led technical reviews to uphold code quality across all 12 sites.",
    highlights: [
      "Developed eDealer functionality from scratch using React, HTML5, CSS3, JavaScript, SFCC, and SFRA.",
      "Contributed to successful implementation and optimization of 12 sites focused on performance, UI quality, and scalability.",
      "Designed and developed warranty module and cart flyout contributing to a 14% monthly increase in client revenue.",
    ],
    features: ["eDealer From Scratch", "Warranty Module", "Cart Flyout (+14% Rev)", "12-Site Rollout"],
    stack: ["SFCC", "SFRA", "React.js", "JavaScript", "ISML", "SCSS", "Node.js", "Figma"],
    featured: true,
    accent: "amber",
    liveUrl: "https://www.stanleyblackanddecker.com",
  },
  {
    slug: "richemont",
    name: "Richemont",
    subtitle: "Luxury Storefront Engineering & Frontend Leadership",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "HCL Tech",
    period: "Aug 2024 to Sept 2025",
    role: "Frontend Lead",
    impactBadge: "Client-Facing Lead",
    image: "/images/projects/richemont-official.jpg",
    summary:
      "Led frontend development directly with luxury retail stakeholders, resolving critical P1 production tickets, building localized transactional emails from scratch, and delivering SFCC training.",
    challenge:
      "Maintaining luxury brand craft, multi-locale compatibility, and strict SLA execution under high-priority production pressure.",
    solution:
      "Standardized reusable Page Designer modules, authored localized transactional/non-transactional email templates from scratch, and mentored team members.",
    highlights: [
      "Led frontend development team working directly with clients to gather requirements, define solutions, estimate, and prioritize tasks.",
      "Handled critical and high-priority production tickets maintaining quality, performance, and standards.",
      "Designed and developed transactional and non-transactional emails from scratch with full localization and cross-locale support.",
      "Built custom Page Designer components and conducted SFCC training sessions to mentor developers.",
    ],
    features: ["Frontend Team Lead", "Transactional Emails", "Critical P1 SLA", "Page Designer Modules"],
    stack: ["SFCC", "SFRA", "Page Designer", "ISML", "JavaScript", "SCSS", "Business Manager"],
    featured: false,
    accent: "chrome",
    liveUrl: "https://www.richemont.com",
  },
  {
    slug: "build-a-bear",
    name: "Build-A-Bear",
    subtitle: "From-Scratch SFCC/SFRA E-Commerce Build",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "Merkle, A Dentsu Company",
    period: "Jan 2022 to Jul 2024",
    role: "SFCC Associate Developer",
    impactBadge: "Built From Scratch",
    image: "/images/projects/build-a-bear.svg",
    summary:
      "Played a key role building the Build-A-Bear e-commerce storefront from scratch using SFCC/SFRA, covering Menu Bar, PLP, PDP, Store Locator, Cart, warranty module, and cart flyout.",
    challenge:
      "Translating a richly branded, asset-heavy retail experience into a scalable, responsive, fast-loading SFRA architecture.",
    solution:
      "Engineered core storefront modules with brand-exact precision, lazy loading, and disciplined asset management.",
    highlights: [
      "Built core storefront modules from scratch: Menu Bar, PLP, PDP, Store Locator, and Cart.",
      "Collaborated with backend, design, and QA teams for pixel-perfect cross-browser delivery.",
      "Focused on performance optimization, lazy loading, and efficient asset management.",
      "Developed warranty module and cart flyout contributing to a 14% monthly revenue lift.",
    ],
    features: ["Menu Bar & PLP/PDP", "Store Locator", "Cart & Cart Flyout", "Warranty Module"],
    stack: ["SFCC", "SFRA", "ISML", "JavaScript", "SCSS", "Lazy Loading"],
    featured: true,
    accent: "emerald",
    liveUrl: "https://www.buildabear.com",
  },
  {
    slug: "wacky-willy",
    name: "Wacky Willy",
    subtitle: "Salesforce PWA Kit & Taiwan Single-Page Shipping",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "Merkle, A Dentsu Company",
    period: "Jan 2022 to Jul 2024",
    role: "PWA Kit / React Developer",
    impactBadge: "Headless PWA Kit",
    image: "/images/projects/wacky-willy-official.jpg",
    summary:
      "Enterprise headless commerce storefront on Salesforce PWA Kit featuring Cart, Checkout, Order Confirmation, and Taiwan single-page shipping with Daum Address Locator.",
    challenge:
      "Streamlining regional checkout accuracy while maintaining reusable headless React architecture.",
    solution:
      "Delivered a single-page shipping flow integrated with Daum Address Locator plus accessible cross-browser checkout components.",
    highlights: [
      "Developed Cart, Checkout, and Order Confirmation on Salesforce PWA Kit.",
      "Implemented single-page shipping experience for the Taiwan storefront integrating Daum Address Locator.",
      "Ensured cross-browser compatibility, accessibility compliance, and pixel-perfect UI.",
    ],
    features: ["PWA Kit Checkout", "Taiwan Single-Page Shipping", "Daum Address Locator"],
    stack: ["Salesforce PWA Kit", "React.js", "SCAPI", "REST APIs", "Accessibility"],
    featured: false,
    accent: "cyan",
    liveUrl: "https://www.wackywilly.co.kr/",
  },
  {
    slug: "fairliar",
    name: "Fairliar",
    subtitle: "Headless PWA Kit + Chakra UI Storefront",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "Merkle, A Dentsu Company",
    period: "Jan 2022 to Jul 2024",
    role: "Frontend Developer",
    impactBadge: "OCAPI / SCAPI",
    summary:
      "Reusable React & Chakra UI commerce modules on Salesforce PWA Kit wired to custom controllers, OCAPI/SCAPI APIs, and dynamic Page Designer banners.",
    challenge:
      "Enabling dynamic merchandising control inside a decoupled React storefront.",
    solution:
      "Built configurable Page Designer header banners and theme configs integrated cleanly with custom SFCC backend endpoints.",
    highlights: [
      "Developed Home, Cart, Checkout, and Order Confirmation modules using React, Chakra UI, and PWA Kit.",
      "Built Page Designer components for dynamic header banners and custom theme configurations.",
      "Integrated React components with custom controllers, OCAPI/SCAPI, and REST APIs.",
    ],
    features: ["Chakra UI + PWA Kit", "Dynamic Header Banners", "OCAPI / SCAPI Integration"],
    stack: ["React.js", "Chakra UI", "PWA Kit", "Page Designer", "OCAPI", "SCAPI"],
    featured: false,
    accent: "emerald",
    liveUrl: "https://www.fairliar.com",
  },
  {
    slug: "gfore-peter-millar",
    name: "Gfore & Peter Millar",
    subtitle: "Enterprise UAT, Critical P1 Fixes & Custom PLP",
    ownership: "enterprise",
    category: "sfcc",
    clientOrOrg: "Merkle, A Dentsu Company",
    period: "Jan 2022 to Jul 2024",
    role: "SFCC Developer",
    impactBadge: "P1 Stabilization",
    summary:
      "UAT and release validation, high-volume critical P1 production issue resolution, Custom PLP, and Marketing Tiles for luxury apparel storefronts.",
    challenge:
      "Resolving high-priority launch defects cleanly across QA, PM, and client teams under tight release windows.",
    solution:
      "Executed surgical root-cause fixes and shipped maintainable, responsive SFRA enhancements.",
    highlights: [
      "Contributed to UAT and release validation ensuring stable SFCC/SFRA releases.",
      "Resolved large volumes of UAT and critical P1 production issues across UI/UX, functional, and performance layers.",
      "Built Custom PLP, Marketing Tiles, and responsive SFRA UI enhancements.",
    ],
    features: ["Critical P1 Resolution", "Custom PLP", "Marketing Tiles", "UAT Validation"],
    stack: ["SFCC", "SFRA", "JavaScript", "SCSS", "UAT / QA"],
    featured: false,
    accent: "chrome",
    liveUrl: "https://www.gfore.com",
  },
];

export const experiences: ExperienceItem[] = [
  {
    id: "popsockets",
    company: "PopSockets",
    role: "SFCC Developer / Senior Frontend Contributor",
    period: "Sept 2025 to Present",
    location: "Remote / India",
    summary:
      "Driving core storefront merchandising, discovery flyouts, upsell funnels, localization, and Core Web Vitals across global SFCC storefronts.",
    stack: [
      "SFCC",
      "Demandware",
      "SFRA",
      "React.js",
      "Node.js",
      "OCAPI",
      "ISML",
      "Google Analytics",
      "Weglot",
      "CI/CD",
      "Claude / Codex / Antigravity",
      "Figma",
    ],
    highlights: [
      "Built and enhanced Filter Flyout, Search Flyout / New Search, Bundle Journey, Build Your Kit, Product Set, CYO (Create Your Own), Pre-Purchase Upsell, Post-Purchase Upsell, and Product Recommendation modules.",
      "Implemented complete Weglot multi-language localization (frontend & backend) for cross-locale experiences.",
      "Improved page performance and Core Web Vitals (LCP, CLS) via lazy loading, image optimization, and render-blocking resource reduction across PLP, PDP & Home pages.",
      "Built reusable Page Designer components and customizable banners improving merchandising flexibility.",
      "Worked on backend custom controllers, REST API integrations, WCAG accessibility fixes, SEO, code reviews, and merchandising team collaboration.",
    ],
    accent: "emerald",
  },
  {
    id: "hcl-tech",
    company: "HCL Tech",
    role: "Consultant (SFCC / Frontend Lead)",
    period: "Aug 2024 to Sept 2025",
    location: "India",
    summary:
      "Managed project operations and led frontend delivery across 12 enterprise storefronts (including Stanley Black & Decker and Richemont) while interviewing and mentoring SFCC developers.",
    stack: ["React.js", "SFCC", "SFRA", "Demandware", "Node.js", "ISML", "SCSS", "Business Manager", "Figma"],
    highlights: [
      "Managed project operations and coordinated cross-functional teams to ensure smooth, timely delivery.",
      "Served as a core member of the SFCC technical interview panel, evaluating candidates across frontend, backend, customizations, and integrations.",
      "Designed and delivered structured SFCC training programs, mentoring developers and enabling smooth onboarding onto active projects.",
      "Built eDealer functionality from scratch using React, HTML5, CSS3, JavaScript, SFCC, and SFRA.",
      "Contributed to 12 sites, delivering warranty module and cart flyout resulting in a 14% monthly increase in client revenue.",
      "Led the frontend team, driving delivery of complex features and conducting technical code reviews.",
    ],
    accent: "amber",
  },
  {
    id: "merkle",
    company: "Merkle, A Dentsu Company",
    role: "SFCC Associate Developer",
    period: "Jan 2022 to Jul 2024",
    location: "India",
    summary:
      "Shipped enterprise SFRA and headless PWA Kit storefronts for Build-A-Bear, Wacky Willy, Fairliar, and Gfore / Peter Millar. Awarded High Climb Award (Q3 2023).",
    stack: ["React.js", "SFCC / SFRA", "Demandware", "PWA Kit", "Node.js", "Amazon Bedrock", "Azure", "Business Manager"],
    highlights: [
      "Successfully delivered 3 end-to-end projects and contributed to approximately 55% of project tasks across storefront delivery.",
      "Improved storefront performance by up to 40% via lazy loading and optimized masonry layouts.",
      "Developed scalable reusable SFCC & PWA Kit components, flexible marketing tiles, Page Designer modules, and Content Assets.",
      "Developed voice search and product customization features enhancing storefront interactivity.",
      "Implemented custom controllers, REST APIs, and cross-browser pixel-perfect UI with design, backend, and QA teams.",
      "Received the High Climb Award to Q3 2023 @ Merkle for strong engineering impact.",
    ],
    accent: "cyan",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    category: "Frontend & 3D Engineering",
    items: [
      "React.js",
      "Next.js 15",
      "TypeScript",
      "JavaScript",
      "HTML5",
      "CSS3",
      "SASS (SCSS)",
      "Redux",
      "Three.js",
      "React Three Fiber",
      "Framer Motion",
      "Tailwind CSS",
      "Bootstrap",
      "Material UI",
      "Ant Design",
      "Radix UI",
      "Chakra UI",
      "jQuery",
      "AJAX / JSON",
      "Vite",
    ],
  },
  {
    category: "Salesforce Commerce Cloud (SFCC)",
    items: [
      "SFCC",
      "SFRA",
      "PWA Kit",
      "ISML",
      "Demandware",
      "Page Designer",
      "Content Assets",
      "Content Slots",
      "OCAPI",
      "SCAPI",
      "Custom Controllers",
      "Business Manager Admin",
    ],
  },
  {
    category: "Backend, Data, Cloud & DevOps",
    items: [
      "Node.js",
      "REST APIs",
      "Java REST Integration",
      "PostgreSQL",
      "Supabase",
      "MongoDB",
      "MySQL",
      "Cloudinary",
      "Vercel",
      "Render",
      "Hostinger",
      "Cloudflare",
      "Oracle Cloud (OCI)",
      "Azure / Amazon Bedrock",
      "CI/CD",
      "Git / GitHub / Bitbucket",
    ],
  },
  {
    category: "Analytics, SEO & Performance",
    items: [
      "Google Analytics (GA4)",
      "Google Tag Manager (GTM)",
      "Google Search Console API",
      "Microsoft Clarity",
      "SEO / AEO / GEO",
      "Core Web Vitals (LCP, CLS)",
      "Lighthouse",
      "Figma / JIRA",
    ],
  },
  {
    category: "AI Tools, Agents & Automation",
    items: [
      "Claude",
      "Codex",
      "Gemini AI",
      "GitHub Copilot",
      "Cursor",
      "Antigravity",
      "NotebookLM",
      "Stitch",
      "AI Agents",
      "n8n Automation",
      "Workflow Automation",
      "API Integrations",
    ],
  },
];

export const achievements = [
  {
    title: "High Climb Award",
    org: "Merkle, A Dentsu Company",
    period: "Q3 2023",
    detail: "Recognized for high-impact storefront engineering, ~55% task delivery contribution, and consistent excellence.",
  },
  {
    title: "Salesforce AI Associate",
    org: "Salesforce Certification",
    period: "Certified",
    detail: "Validated fundamentals of AI integration, responsible data ethics, and CRM intelligence.",
  },
];

export function getProjectBySlug(slug: string): ResumeProject | undefined {
  return projects.find((p) => p.slug === slug);
}

export const personalProjects = projects.filter((p) => p.ownership === "personal");
export const enterpriseProjects = projects.filter((p) => p.ownership === "enterprise");
