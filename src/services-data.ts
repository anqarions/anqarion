/**
 * Services facts shared by the /services page and the build prerender (crawlable copy + JSON-LD),
 * so the visible page, the structured data and llms-full.txt never drift apart.
 * House rule: no dash characters in visible copy.
 */

export const CAPABILITIES = [
  {
    id: "web",
    title: "Web platforms",
    desc: "Marketing sites, storefronts and web apps that load in under a second and turn visitors into enquiries.",
    items: ["React and TypeScript web apps", "Custom ecommerce and checkout", "Editorial landing and launch sites", "Component and design systems"],
  },
  {
    id: "mobile",
    title: "Mobile apps",
    desc: "Fluid iOS and Android apps with native gestures, offline support and push notifications, built once with React Native.",
    items: ["React Native", "iOS and Android", "Offline first", "Push notifications"],
  },
  {
    id: "backend",
    title: "Backend and APIs",
    desc: "Secure business logic, transactional email, payment flows and real time order workflows.",
    items: ["Django or Node.js APIs", "PostgreSQL", "REST and WebSockets", "Auth, billing and integrations"],
  },
  {
    id: "cloud",
    title: "Data and cloud",
    desc: "Databases, caching and zero downtime deployments, with automated daily backups.",
    items: ["MySQL and MongoDB", "Redis caching", "Docker containers", "AWS or Oracle Cloud"],
  },
  {
    id: "seo",
    title: "Speed and SEO",
    desc: "Every launch is audited on PageSpeed Insights, with semantic structure, structured data and Core Web Vitals tuned before handoff.",
    items: ["90+ Lighthouse", "JSON LD schema", "WCAG accessibility", "Edge caching"],
  },
];

export const ENGAGEMENTS = [
  {
    id: "launch-sprint",
    title: "Launch Sprint",
    scope: "Fixed scope",
    timeline: "2 to 4 weeks",
    bestFor: "Marketing sites, portfolios, MVPs and fast storefront launches with clear deliverables from day one.",
    includes: ["Live staging link in week one", "Under 1 second load and SEO setup", "Full code and domain handover"],
  },
  {
    id: "full-product-build",
    title: "Full Product Build",
    scope: "End to end",
    timeline: "4 to 10 weeks",
    bestFor: "Platforms ready to scale: frontend, backend API, database design and cloud deployment.",
    includes: ["Architecture and UI system", "Auth, billing and integrations", "Automated backups and SSL"],
  },
  {
    id: "speed-seo-overhaul",
    title: "Speed and SEO Overhaul",
    scope: "Optimisation",
    timeline: "1 to 2 weeks",
    bestFor: "An existing site that needs 90+ Core Web Vitals, accessibility fixes and clean search indexing.",
    includes: ["Bundle and asset compression", "Semantic HTML and JSON LD schema", "Before and after PageSpeed report"],
  },
];

export const PROCESS = [
  { when: "Days 1 to 2", title: "Discover", text: "We align on business goals, user flows, technical constraints and fixed milestone deliverables before a line of code ships." },
  { when: "Days 3 to 6", title: "Design", text: "A cohesive visual system of type, motion, colour and responsive layouts, validated directly in the browser." },
  { when: "Week 1 onwards", title: "Build", text: "Frontend, backend APIs, database schemas and integrations ship continuously to a live staging link you can test any time." },
  { when: "Launch and beyond", title: "Grow", text: "We verify PageSpeed Insights scores, harden backups and hand over the full code and credentials. Never a fragile black box." },
];

export const SERVICE_FAQ = [
  {
    q: "How long does a project take?",
    a: "A Launch Sprint takes 2 to 4 weeks, a Full Product Build 4 to 10 weeks and a Speed and SEO Overhaul 1 to 2 weeks. Your quote confirms the exact timeline.",
  },
  {
    q: "How much does a project cost?",
    a: "Every project is quoted individually after a short brief or call, so you pay for what your business needs and nothing else.",
  },
  {
    q: "Do I own the code?",
    a: "Yes. At launch you receive the private repository, documentation, full intellectual property and all admin credentials and API keys.",
  },
  {
    q: "How do payments work?",
    a: "A 50% advance is due before development starts and the rest is settled at launch. Cancel within two days of confirmation for a full refund.",
  },
  {
    q: "Do you work with clients outside Bangladesh?",
    a: "Yes. We are based in Bangladesh and work with clients worldwide, with calls on Google Meet or Zoom, or async over email.",
  },
  {
    q: "Can you guarantee my website will never be hacked?",
    a: "No honest studio can promise that. We design systems to resist breaches and to recover quickly, with automated backups.",
  },
  {
    q: "Will a redesign hurt my Google rankings?",
    a: "Not when done properly. We map old URLs, set up redirects and keep the pages that already rank.",
  },
];
