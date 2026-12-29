import { siteConfig } from "@/config/site";
import { achievements, projects, skillGroups } from "@/data/portfolio";
import { getSiteUrl } from "@/lib/site-url";

export function JsonLd() {
  const baseUrl = getSiteUrl();
  const allSkills = skillGroups.flatMap((g) => g.items);

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${baseUrl}/#person`,
        name: siteConfig.owner.fullName,
        url: baseUrl,
        image: `${baseUrl}/images/shubham-profile.jpg`,
        email: `mailto:${siteConfig.contact.email}`,
        telephone: siteConfig.contact.phone,
        jobTitle: "Full-Stack SFCC Developer & Founder of PicSzn",
        description: siteConfig.owner.bioShort,
        worksFor: {
          "@type": "Organization",
          name: "PopSockets",
        },
        founder: {
          "@type": "Organization",
          name: "PicSzn",
          url: "https://www.picszn.com",
        },
        knowsAbout: allSkills,
        award: achievements.map((a) => `${a.title} (${a.org})`),
        sameAs: [
          siteConfig.contact.linkedinUrl,
          siteConfig.contact.githubUrl,
          "https://www.picszn.com",
          "https://byop-beige.vercel.app",
          "https://github.com/ShubhamChaurasia22/open-corporate-skills",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: `${siteConfig.owner.fullName} | Paper Portfolio`,
        description: siteConfig.brand.tagline,
        publisher: { "@id": `${baseUrl}/#person` },
        inLanguage: "en-US",
      },
      {
        "@type": "ProfilePage",
        "@id": `${baseUrl}/#profilepage`,
        url: baseUrl,
        name: `${siteConfig.owner.fullName} Portfolio`,
        mainEntity: { "@id": `${baseUrl}/#person` },
        hasPart: projects.map((p) => ({
          "@type": "CreativeWork",
          name: p.name,
          url: `${baseUrl}/projects/${p.slug}`,
          description: p.summary,
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
