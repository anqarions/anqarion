/**
 * SEO facts shared by the client (App.tsx, footer) and the build prerender (vite.config.ts).
 * Edit titles, descriptions and official profiles here only. The home title and description
 * live in .figma/make/site.json because the Figma site plugin writes them into index.html.
 * The build syncs sameAs / alternateName into the index.html JSON-LD; public/llms.txt is manual.
 */
import site from "../.figma/make/site.json";

/**
 * Live domain for every SEO URL (canonical, sitemap, robots, og, JSON-LD). The brand is Anqariondevs,
 * SEO points at the domain that serves the site.
 * Switched to anqarion.com on 2026-12-08 (nonamedevs.com 308s here).
 */
export const SITE_URL = "https://anqarion.com";
/** KodaAi lives in its own app; every Koda link and the old /KodaAi page go here. */
export const KODA_APP_URL = "https://kodaai-app.vercel.app";
export const ORG_ID = `${SITE_URL}/#org`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const HOME_PAGE_ID = `${SITE_URL}/#webpage`;
export const FOUNDER_ID = `${SITE_URL}/aidenshoroz#aiden`;
const LOGO_URL = `${SITE_URL}/images/brand/anqarion-logo.png`;

/** Robots directive for every indexable page, prerendered and after client route changes. */
export const ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

/** Other spellings people search the studio by. */
export const ORG_ALT_NAMES = ["Anqariondevs", "Anqarion Devs", "AnqarionDevs", "anqarion.com", "nndlabs"];
export const SITE_ALT_NAMES = ["Anqariondevs", "Anqarion Devs", "anqarion.com", "nonamedevs.com"];

/** Official Anqarion profiles (schema.org sameAs). Mirror changes in backlinks.txt and public/llms.txt. */
export const ORG_PROFILES = {
  linkedin: "https://www.linkedin.com/company/anqarion/",
  github: "https://github.com/anqarions",
  instagram: "https://www.instagram.com/anqarion.labs/",
};
export const ORG_SAME_AS: string[] = [ORG_PROFILES.linkedin, ORG_PROFILES.github, ORG_PROFILES.instagram];

/** Aiden Shoroz's own profiles (schema.org sameAs on the founder). */
export const FOUNDER_SAME_AS = [
  "https://www.linkedin.com/in/shafayet-islam-shoroz-a22405417/",
  "https://www.behance.net/aidenshoroz",
  "https://github.com/aidnth14",
  "https://www.instagram.com/aidnth14",
  "https://www.facebook.com/aiden.shoroz",
  "https://dev.to/aidnth14",
  "https://aiden-shoroz.itch.io",
  "https://about.me/shoroz",
];

/** Compact Organization node, embedded on every prerendered page so each page's graph resolves the publisher. */
export const ORG_NODE = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Anqarion",
  alternateName: ORG_ALT_NAMES,
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject", "@id": `${LOGO_URL}#image`, url: LOGO_URL, contentUrl: LOGO_URL, width: 256, height: 256,
    name: "Anqarion logo", caption: "Anqarion logo", creditText: "Anqarion", creator: { "@id": ORG_ID },
    copyrightNotice: "© 2026 Anqarion", license: `${SITE_URL}/legal`, acquireLicensePage: `${SITE_URL}/start`,
  },
  email: "hello@anqariondevs.com",
  sameAs: ORG_SAME_AS,
  founder: [{ "@id": FOUNDER_ID }, { "@id": `${SITE_URL}/shajidbinkhorshed#person` }, { "@id": `${SITE_URL}/shahmirahmedriddo#person` }],
};

export const WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: "Anqarion",
  alternateName: SITE_ALT_NAMES,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
};

export type PageMeta = { title: string; description: string };

/** One title and description per route: the prerendered head and the client-side title both read this. */
export const ROUTE_META = {
  "/": { title: site.title, description: site.description },
  "/services": {
    title: "Website & Web App Development Services | Anqarion",
    description:
      "Anqarion builds websites, web apps, mobile apps and secure backends for industrial and new businesses. Launch Sprints ship in 2 to 4 weeks.",
  },
  "/projects": {
    title: "Projects: Polrware, Drydown & piven llya | Anqarion",
    description:
      "Live work by Anqarion: Polrware, a winter store with 100 SEO, Drydown, a fragrance diary, and piven llya, a video editor portfolio.",
  },
  "/vision": {
    title: "Our Vision: Why We Build the Way We Do | Anqarion",
    description:
      "The beliefs behind Anqarion: interaction matters, speed is part of design, products should ship, and foundations come before features.",
  },
  "/legal": {
    title: "Terms, Privacy Policy & Refunds | Anqarion",
    description:
      "Anqarion terms, privacy, refund and copyright policy under Bangladeshi law: 50% advance, a two day refund window, no tracking, full ownership.",
  },
  "/start": {
    title: "Start a Project or Book a Call | Anqarion",
    description:
      "Send Anqarion a two minute project brief or book a call. Get a clear plan and quote within 24 hours for your website or web app.",
  },
  "/aidenshoroz": {
    title: "Aiden Shoroz | CEO & Co-founder, Anqarion",
    description:
      "Aiden Shoroz (Shafayet Islam Shoroz) is CEO and co-founder of Anqarion, a systems architect building secure, scalable web infrastructure.",
  },
  "/kodaai": {
    title: "KodaAi | The AI Assistant Built by Anqarion",
    description:
      "KodaAi is the AI assistant Anqarion built in house. It answers site questions, handles routine email fast and hands sensitive work to a person.",
  },
  "/academy": {
    title: "Anqarion Academy | Learn to Build for the Web the Right Way",
    description:
      "Anqarion Academy teaches the foundations we build on: secure system design, fast frontends, technical SEO and shipping real products.",
  },
  "/shajidbinkhorshed": {
    title: "Shajid Bin Khorshed | CCO & Co-founder, Anqarion",
    description:
      "Shajid Bin Khorshed is co-founder and Chief Creative Officer of Anqarion, leading creative direction, brand systems and interface design.",
  },
  "/shahmirahmedriddo": {
    title: "Shahmir Ahmed Riddo | CTO & Co-founder, Anqarion",
    description:
      "Shahmir Ahmed Riddo is co-founder and CTO of Anqarion, leading technical architecture, engineering standards, security and reliability.",
  },
  "/404": { title: "Page not found | Anqarion", description: site.description },
} satisfies Record<string, PageMeta>;

/** Routes whose public URL is not the lowercase route key (canonical, og:url, sitemap, internal links). */
export const CANONICAL_PATH: Partial<Record<keyof typeof ROUTE_META, string>> = { "/kodaai": "/KodaAi" };
