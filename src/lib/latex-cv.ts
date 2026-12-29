/**
 * Overleaf-ready, ATS-optimized LaTeX CV Generator.
 * Uses the user's exact LaTeX template verbatim, injecting ONLY the
 * JD-tailored Profile Summary and optional top JD-aligned highlight
 * so AI token usage stays minimal while keeping layout & links identical.
 */

export interface LatexJobInput {
  title: string;
  company: string;
  location?: string;
  description?: string;
}

export interface LatexTailorInput {
  atsScore: number;
  baseAtsScore?: number;
  matchedKeywords: string[];
  tailoredSummary: string;
  tailoredHighlights: string[];
}

export function escapeLatex(text: string): string {
  return String(text || "")
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/—/g, "--")
    .replace(/–/g, "--");
}

function boldKeywordsLatex(escapedText: string, keywords: string[]): string {
  let result = escapedText;
  const unique = Array.from(new Set(keywords))
    .map((k) => k.trim())
    .filter((k) => k.length >= 2 && k.length <= 28)
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);

  for (const kw of unique) {
    const escapedKw = escapeLatex(kw).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?<!\\\\textbf\\{)\\b(${escapedKw})\\b`, "gi");
    result = result.replace(regex, "\\textbf{$1}");
  }
  return result;
}

export const DEFAULT_SUMMARY =
  "Full-Stack SFCC Developer with 5 years of experience specializing in scalable e-commerce storefronts using SFCC, SFRA, PWA Kit, ISML, React.js, Node.js, TypeScript, and Business Manager administration. Proven expertise in frontend architecture, server-side controllers, REST/OCAPI/SCAPI integrations, Page Designer, Core Web Vitals optimization, and WCAG accessibility. Experienced in leading frontend teams, client handling, technical interviewing, and SFCC developer training.";

function normalizeForCompare(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function detectCvChanges(
  tailoredSummary?: string,
  tailoredHighlights?: string[],
  jobText = ""
): { cvChanged: boolean; cvChangeReason: string } {
  const cleanSummary = (tailoredSummary || "").trim();
  const summaryChanged =
    cleanSummary.length > 0 &&
    normalizeForCompare(cleanSummary) !== normalizeForCompare(DEFAULT_SUMMARY);

  const leadHighlight = (tailoredHighlights ?? [])
    .map((h) => h.trim())
    .find((h) => h.length > 15);

  const selectedProject = selectSecondaryProject(jobText);
  const projectChanged = selectedProject !== "octo";
  const projectLabel =
    selectedProject === "open-corporate-skills"
      ? "Open Corporate Skills"
      : selectedProject === "byop"
      ? "BYOP SaaS"
      : "";

  const parts: string[] = [];
  if (summaryChanged) parts.push("Profile Summary");
  if (leadHighlight) parts.push("lead Experience bullet");
  if (projectChanged) parts.push(`Projects (${projectLabel})`);

  if (parts.length > 0) {
    return {
      cvChanged: true,
      cvChangeReason: `Tailored ${parts.join(", ")} for this JD.`,
    };
  }
  return {
    cvChanged: false,
    cvChangeReason: "Same as your default Resume PDF — no new CV edits needed.",
  };
}

function selectSecondaryProject(jobText: string): "octo" | "open-corporate-skills" | "byop" {
  const lower = jobText.toLowerCase();
  if (
    /\b(ai|llm|agent|agentic|copilot|claude|openai|gemini|mcp|prompt|automation|rag)\b/i.test(lower)
  ) {
    return "open-corporate-skills";
  }
  if (
    /\b(pharmacy|healthcare|health|medical|retail|compliance|erp|qr|b2b saas|saas)\b/i.test(lower)
  ) {
    return "byop";
  }
  return "octo";
}

function buildSecondaryProjectTex(job: LatexJobInput): string {
  const choice = selectSecondaryProject(`${job.title} ${job.description || ""}`);
  if (choice === "open-corporate-skills") {
    return `\\projheader{\\href{https://github.com/ShubhamChaurasia22/open-corporate-skills}{Open Corporate Skills -- 50+ Production Agent Skills (Open Source)}}{Agent Skills (SKILL.md), Claude, Codex, Antigravity, Cursor, Security Guardrails}
\\begin{itemize}
    \\item Authored \\textbf{50+ production-ready SKILL.md workflows} compatible with Claude, Codex, Antigravity, and Cursor for engineering catch-up, inbox triage, and ownership mapping.
    \\item Enforced \\textbf{Read-Only by Default} safety and \\textbf{prompt-injection defenses} across parallel multi-tool collectors (Jira, GitHub, Slack, Linear, Notion) with zero-fabrication citation rules.
\\end{itemize}`;
  }
  if (choice === "byop") {
    return `\\projheader{\\href{https://byop-beige.vercel.app/}{BYOP -- Pharmacy Counter QR \\& Compliance SaaS (Public Beta)}}{Next.js, React, TypeScript, Tailwind CSS, JSON-LD SEO, DPDP 2023, Vercel}
\\begin{itemize}
    \\item Built a Pan-India \\textbf{counter QR register and storefront builder} for retail chemists and hospital pharmacies with automated Form 20/21 Drug License and Registered Pharmacist verification.
    \\item Designed \\textbf{Marg ERP, Busy, and Tally} stock/PTR-PTC rate export sync alongside a built-in 15-point inspection readiness checklist and DPDP 2023 privacy templates.
\\end{itemize}`;
  }
  return `\\projheader{\\href{https://octo-pink-mu.vercel.app/}{Octo -- Enterprise Scheduling \\& Core HR Platform}}{Next.js 15, React 19, TypeScript, Tailwind CSS, TanStack Query, Java REST APIs, CI/CD}
\\begin{itemize}
    \\item Integrated \\textbf{Java REST APIs} with TanStack Query for real-time dashboards, performance metrics, license capacity tracking, and public scheduling links.
    \\item Engineered interactive \\textbf{booking timelines, scheduling workflows, and charting systems} with accessible UI using Radix UI, Framer Motion, React Hook Form, and Zod.
\\end{itemize}`;
}

export function buildLatexCv(job: LatexJobInput, tailored: LatexTailorInput): string {
  const keywords = tailored.matchedKeywords ?? [];
  const rawSummary = tailored.tailoredSummary?.trim() || DEFAULT_SUMMARY;
  const summaryTex = boldKeywordsLatex(escapeLatex(rawSummary), keywords);

  // Inject at most 1 concise JD-aligned lead highlight, replacing the 5th bullet
  // so Page 1 never overflows onto a 3rd page before \newpage.
  const leadHighlight = (tailored.tailoredHighlights ?? [])
    .map((h) => h.trim())
    .find((h) => h.length > 15);
  const popSocketsBullets = leadHighlight
    ? [
        boldKeywordsLatex(escapeLatex(leadHighlight), keywords),
        `Developed and enhanced \\textbf{Bundle Journey}, \\textbf{Product Set Journey}, and \\textbf{CYO (Create Your Own)} experiences using SFRA controllers, server-side JavaScript, Node.js, and REST APIs.`,
        `Engineered responsive \\textbf{Filter Flyout} and \\textbf{Search Flyout} modules alongside \\textbf{pre- and post-purchase upsell} flows to streamline product discovery and increase average order value.`,
        `Built reusable \\textbf{Page Designer} components, integrated \\textbf{Weglot} for multi-language localization, and improved \\textbf{WCAG accessibility}, Core Web Vitals (LCP, CLS), and lazy loading across Home, PLP, and PDP pages.`,
        `Resolved production, console, and accessibility issues while contributing to SEO, refactoring, and backend data communication across storefronts.`,
      ]
    : [
        `Developed and enhanced \\textbf{Bundle Journey}, \\textbf{Product Set Journey}, and \\textbf{CYO (Create Your Own)} experiences using SFRA controllers, server-side JavaScript, Node.js, and REST APIs.`,
        `Engineered responsive \\textbf{Filter Flyout} and \\textbf{Search Flyout} modules alongside \\textbf{pre- and post-purchase upsell} flows to streamline product discovery and increase average order value.`,
        `Built reusable \\textbf{Page Designer} components, integrated \\textbf{Weglot} for multi-language localization, and improved \\textbf{WCAG accessibility}, Core Web Vitals (LCP, CLS), and lazy loading across Home, PLP, and PDP pages.`,
        `Resolved production, console, and accessibility issues while contributing to SEO, refactoring, and backend data communication across storefronts.`,
        `Collaborated with merchandising and e-commerce teams, leading frontend code reviews and delivering scalable storefront enhancements aligned with business goals.`,
      ];
  const popSocketsBulletsTex = popSocketsBullets.map((b) => `    \\item ${b}`).join("\n");

  const targetComment = `% Tailored for: ${escapeLatex(job.title)} @ ${escapeLatex(job.company)}${
    job.location ? ` (${escapeLatex(job.location)})` : ""
  } | ATS: ${tailored.baseAtsScore ?? 65}% -> ${tailored.atsScore}%`;

  return `${targetComment}
\\documentclass[11pt, a4paper]{article}
\\usepackage[a4paper, top=1.0cm, bottom=1.0cm, left=1.2cm, right=1.2cm]{geometry}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage[scaled=0.95]{helvet}
\\renewcommand{\\familydefault}{\\sfdefault}
\\usepackage{enumitem}
\\usepackage{xcolor}
\\usepackage{fontawesome5}
\\usepackage{hyperref}

\\definecolor{accent}{HTML}{1E3A5F}
\\definecolor{textdark}{HTML}{1A1A1A}
\\definecolor{muted}{HTML}{4A5568}

\\hypersetup{
    colorlinks=true,
    urlcolor=accent,
    linkcolor=accent
}

\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{0pt}

\\newcommand{\\ressection}[1]{%
    \\vspace{10pt}%
    {\\fontsize{11}{13}\\selectfont\\bfseries\\color{accent}\\uppercase{#1}}\\par
    \\vspace{2pt}%
    {\\color{accent}\\hrule height 0.8pt}%
    \\vspace{5pt}%
}

\\newcommand{\\jobheader}[3]{%
    \\textbf{#1} \\hfill \\textbf{\\small #2}\\\\
    {\\small\\color{muted}\\textbf{Tech Stack:} #3}\\par
    \\vspace{2.5pt}%
}

\\newcommand{\\projheader}[2]{%
    \\textbf{#1} \\hfill {\\small\\color{muted}#2}\\par
    \\vspace{2pt}%
}

\\setlist[itemize]{
    leftmargin=1.15em,
    labelsep=0.5em,
    itemsep=2.6pt,
    topsep=2pt,
    parsep=0pt,
    partopsep=0pt
}

\\begin{document}
\\color{textdark}
\\fontsize{9.2}{11.4}\\selectfont

% HEADER
{\\fontsize{19}{22}\\selectfont\\bfseries\\color{accent} Shubham Chaurasia}\\par
\\vspace{3pt}
{\\small\\textbf{Full-Stack SFCC Developer}\\quad\\textbar\\quad\\faPhone*\\;\\,+91-8577974733\\quad\\textbar\\quad\\faEnvelope\\;\\,\\href{mailto:shubhamchaurasia@zohomail.in}{shubhamchaurasia@zohomail.in}}\\par
\\vspace{2pt}
{\\small\\faLinkedin\\;\\,\\href{https://linkedin.com/in/shubham2201}{linkedin.com/in/shubham2201}\\quad\\textbar\\quad\\faGlobe\\;\\,\\href{https://imshubham.in}{imshubham.in}}\\par

% SUMMARY
\\ressection{Profile Summary}
${summaryTex}

% EXPERIENCE
\\ressection{Professional Experience}

\\jobheader{SFCC Developer -- PopSockets}{Sept 2025 -- Present}{SFCC, SFRA, React.js, Node.js, ISML, OCAPI, Demandware, Google Analytics, CI/CD, Business Manager, Figma, Claude, Codex}
\\begin{itemize}
${popSocketsBulletsTex}
\\end{itemize}

\\vspace{6pt}
\\jobheader{Consultant -- HCL Tech}{Aug 2024 -- Sept 2025}{SFCC, SFRA, React.js, Node.js, ISML, SCSS, Demandware, Business Manager, Figma}
\\begin{itemize}
    \\item \\textbf{Stanley Black and Decker:} Contributed to the implementation and optimization of \\textbf{12 sites}, developing eDealer functionality from scratch plus a \\textbf{warranty module and cart flyout} that drove a \\textbf{14\\% monthly increase in client revenue}.
    \\item \\textbf{Richemont:} Led the frontend team on complex SFRA customizations, backend integrations, critical client tickets, and localized transactional/non-transactional emails from scratch.
    \\item Managed project operations and cross-functional coordination to ensure timely delivery of complex features while enforcing coding and UI best practices.
    \\item Served as a core member of the \\textbf{SFCC technical interview panel} and designed structured \\textbf{SFCC training programs} to mentor and onboard developers into active client projects.
\\end{itemize}

\\vspace{6pt}
\\jobheader{SFCC Associate Developer -- Merkle, A Dentsu Company}{Jan 2022 -- Jul 2024}{SFCC, SFRA, PWA Kit, React.js, Node.js, Demandware, Business Manager, Amazon Bedrock, Azure}
\\begin{itemize}
    \\item \\textbf{\\href{https://www.buildabear.com/}{Build-A-Bear} \\& Gfore / Peter Millar:} Built core SFRA storefront modules (Menu, PLP, PDP, Store Locator, Cart) from scratch, achieved up to \\textbf{40\\% performance improvement} via lazy loading and masonry layouts, and resolved high-priority UAT/P1 production issues.
    \\item \\textbf{Wacky Willy \\& Fairliar (PWA Kit):} Built Home, Cart, Checkout, and Order Confirmation modules using React, Chakra UI, and OCAPI/SCAPI; integrated Daum Address Locator for Taiwan single-page shipping and custom Page Designer components.
    \\item Developed \\textbf{voice search and product customization features} and integrated reusable components with Page Designer and Content Assets to reduce merchandising effort.
\\end{itemize}

% PROJECTS
\\ressection{Projects}

\\projheader{\\href{https://www.picszn.com/}{PicSzn -- AI Powered Prompt Discovery Platform} (\\textbf{4K+ Active Users})}{Next.js 15, React 19, TypeScript, Supabase, PostgreSQL, Cloudinary, Gemini AI, GA4}
\\begin{itemize}
    \\item Architected and scaled an AI-powered platform serving \\textbf{4,000+ active users} using SSR/ISR, a centralized \\textbf{admin panel}, \\textbf{Gemini AI} recommendations, and integrated \\textbf{Google Analytics (GA4) \\& Search Console} automation.
    \\item Developed backend API routes and server-side functionality for content management, SEO automation, analytics insights, and real-time updates without redeployment.
    \\item Optimized for \\textbf{SEO, AEO, GEO, and Core Web Vitals} via structured data, metadata automation, internal linking, caching, and image optimization.
\\end{itemize}

\\vspace{5pt}
${buildSecondaryProjectTex(job)}

\\newpage

% SKILLS
\\ressection{Skills}
\\begin{itemize}
    \\item \\textbf{Salesforce Commerce Cloud:} SFCC, SFRA, PWA Kit, ISML, Demandware, Page Designer, Content Assets, Content Slots, OCAPI, SCAPI, Business Manager.
    \\item \\textbf{Frontend \\& UI:} React.js, Next.js, TypeScript, JavaScript, HTML5, CSS3, SASS/SCSS, Tailwind CSS, Redux, Chakra UI, Material UI, Ant Design, Three.js, React Three Fiber, jQuery, AJAX, Vite.
    \\item \\textbf{Backend, APIs \\& Databases:} Node.js, REST APIs, Custom Controllers, Java REST APIs, PostgreSQL, Supabase, MongoDB, MySQL.
    \\item \\textbf{Analytics, SEO \\& Performance:} Google Analytics (GA4), Google Tag Manager, Google Search Console, Microsoft Clarity, SEO, AEO, GEO, Core Web Vitals, Lighthouse, WCAG Accessibility.
    \\item \\textbf{AI, Automation \\& Cloud/Tools:} Claude, Codex, GitHub Copilot, Cursor, Gemini AI, Antigravity, NotebookLM, Stitch, n8n, Workflow Automation, Vercel, Cloudflare, Render, Hostinger, Oracle Cloud, Git, GitHub, Bitbucket, Figma, JIRA.
\\end{itemize}

% ACHIEVEMENTS
\\ressection{Achievements}
\\begin{itemize}
    \\item \\textbf{High Climb Award -- Q3 2023} @ Merkle \\hspace{1.2cm} \\textbullet\\hspace{0.45em} \\textbf{Salesforce AI Associate} Certificate
\\end{itemize}

\\end{document}
`;
}
