import { Fragment, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  Arrow,
  ContactCTA,
  Count,
  LiveVitalsNote,
  MetricsTiles,
  PixelDissolve,
  SiteFooter,
  SiteHeader,
  SplitWords,
  TechChip,
  useHeroTilt,
  useSpotlight,
  type RoutePath,
} from "./components";
import { CANONICAL_PATH, KODA_APP_URL, ROBOTS, ROUTE_META, SITE_URL } from "./seo";
// Subpages load on demand so the home page ships less JavaScript
const pages = () => import("./pages");
const SiteAssistant = lazy(() => import("./assistant"));
/** Shown inside a device frame (Vision page): skip the chat so it does not stack up inside the preview. */
const FRAMED = typeof window !== "undefined" && window.self !== window.top;
const VisionPage = lazy(() => pages().then((m) => ({ default: m.VisionPage })));
const ServicesPage = lazy(() => pages().then((m) => ({ default: m.ServicesPage })));
const ProjectsPage = lazy(() => pages().then((m) => ({ default: m.ProjectsPage })));
const LegalPage = lazy(() => pages().then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => pages().then((m) => ({ default: m.NotFoundPage })));
const StartProjectPage = lazy(() => pages().then((m) => ({ default: m.StartProjectPage })));
const AidenShorozPage = lazy(() => pages().then((m) => ({ default: m.AidenShorozPage })));
const KodaAiPage = lazy(() => pages().then((m) => ({ default: m.KodaAiPage })));
const LeaderPage = lazy(() => pages().then((m) => ({ default: m.LeaderPage })));
const AcademyPage = lazy(() => pages().then((m) => ({ default: m.AcademyPage })));

const serviceSlides = [
  {
    number: "01",
    theme: "light",
    title: "Digital products",
    text: "High converting websites and web applications shaped around your business, not a template.",
    items: ["Web applications", "Commerce & platforms", "Design systems"],
    image: "/images/illustrations/anqarion-team-vision.webp",
  },
  {
    number: "02",
    theme: "dark",
    title: "Product systems",
    text: "Scalable interfaces, resilient backends and intelligent infrastructure that stay fast as you grow.",
    items: ["Mobile experiences", "Backend architecture", "Cloud infrastructure"],
    image: "/images/illustrations/anqarion-deploy-system.webp",
  },
  {
    number: "03",
    theme: "grey",
    title: "Launch & evolve",
    text: "From first commit to production, then continuous optimization against real performance data.",
    items: ["Deployment & CI/CD", "SEO & accessibility", "Product optimization"],
    image: "/images/illustrations/anqarion-growth-metrics.png",
  },
  {
    number: "04",
    theme: "violet",
    title: "Senior attention",
    text: "Direct communication with the engineers building your product. No agency telephone or account bloat.",
    items: ["24h response SLA", "Week 1 staging URL", "Direct Slack / WhatsApp"],
    image: "/images/illustrations/anqarion-developer-building-product.webp",
  },
  {
    number: "05",
    theme: "lime",
    title: "Full code handover",
    text: "Private repository, clean documentation, and complete IP & admin ownership transferred at launch.",
    items: ["100% client IP", "Zero lock in", "Automated backups"],
  },
];

const capabilityModules = [
  { num: "01", title: "Web Platforms", desc: "Storefronts that load in under a second, SaaS interfaces, and interactive editorial sites crafted for conversion.", items: ["React 19", "TypeScript", "Vite", "Tailwind CSS"] },
  { num: "02", title: "Mobile Apps", desc: "Fluid iOS and Android experiences with native gestures, offline resilience, and shared velocity.", items: ["React Native", "iOS & Android", "Offline first", "Push Notifications"] },
  { num: "03", title: "Backend APIs", desc: "Secure business logic, transactional email, payment rails, and real time order workflows.", items: ["Django", "Node.js", "PostgreSQL", "REST & WebSockets"] },
  { num: "04", title: "Data & Cloud", desc: "High availability database clusters, caching, and zero downtime containerized deployments.", items: ["MySQL · MongoDB", "Redis", "Docker", "AWS · Oracle Cloud"] },
  { num: "05", title: "Speed & SEO", desc: "Every launch audited against PageSpeed Insights, semantic structure, and Core Web Vitals.", items: ["90+ Lighthouse", "JSON LD Schema", "WCAG A11y", "Edge Caching"] },
];

const processSteps = [
  {
    num: "01",
    badge: "Days 1 to 2",
    title: "Discover",
    headline: "Find the sharpest version of the problem.",
    text: "We align on business goals, user flows, technical constraints, and fixed milestone deliverables before a line of code ships.",
    deliverables: ["Scope & architecture brief", "Fixed timeline & budget", "Private repository setup"],
  },
  {
    num: "02",
    badge: "Days 3 to 6",
    title: "Design",
    headline: "Turn strategy into an interface you can feel.",
    text: "We craft a cohesive visual system (typography, motion, colour, and responsive layouts) validated directly in the browser.",
    deliverables: ["Interactive UI prototype", "Design system & tokens", "Mobile first layout pass"],
  },
  {
    num: "03",
    badge: "Week 1+",
    title: "Build",
    headline: "Engineer the full stack with speed built in.",
    text: "Frontend, backend APIs, database schemas, and integrations ship continuously to a live staging URL you can test anytime.",
    deliverables: ["Week one live staging", "Full stack & API wiring", "SSL & cloud provisioning"],
  },
  {
    num: "04",
    badge: "Launch & Beyond",
    title: "Grow",
    headline: "Ship, measure, and hand over cleanly.",
    text: "We verify PageSpeed Insights scores, harden backups, and transfer full code and credentials. Never a fragile black box.",
    deliverables: ["90+ Lighthouse audit", "Automated daily backups", "Full IP & admin handover"],
  },
];

const scores = [
  { value: "90+", label: "Performance", text: "Loads before visitors think to leave." },
  { value: "95+", label: "Accessibility", text: "Usable by more people, out of the box." },
  { value: "100", label: "Best practices", text: "Secure by default, not added later." },
  { value: "100", label: "SEO", text: "Built to be crawled, understood and found." },
];

const IMG_DIMS: Record<string, [number, number]> = {
  "/images/illustrations/anqarion-team-vision.webp": [1761, 578],
  "/images/illustrations/anqarion-deploy-system.webp": [1772, 624],
  "/images/illustrations/anqarion-growth-metrics.png": [1200, 800],
  "/images/illustrations/anqarion-developer-building-product.webp": [1135, 887],
};

const SRCSETS: Record<string, string | undefined> = {
  "/images/illustrations/anqarion-team-vision.webp": "/images/illustrations/anqarion-team-vision-900.webp 900w, /images/illustrations/anqarion-team-vision.webp 1761w",
  "/images/illustrations/anqarion-deploy-system.webp": "/images/illustrations/anqarion-deploy-system-900.webp 900w, /images/illustrations/anqarion-deploy-system.webp 1772w",
  "/images/illustrations/anqarion-developer-building-product.webp": "/images/illustrations/anqarion-developer-building-product-480.webp 480w, /images/illustrations/anqarion-developer-building-product-640.webp 640w, /images/illustrations/anqarion-developer-building-product-960.webp 960w, /images/illustrations/anqarion-developer-building-product.webp 1135w",
};

// From the Vision page ("Foundations before features")
const MANIFESTO = "New businesses get crushed when they skip the groundwork. We pour the concrete first, so what you build on top can stand.";

/** Leader data lives with the pages chunk; load it lazily with the component. */
function LeaderRoute({ route, onNavigate }: { route: RoutePath; onNavigate: (to: string) => void }) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { pages().then((m) => setData(m.LEADERS as Record<string, unknown>)); }, []);
  const leader = data?.[route];
  return leader ? <LeaderPage leader={leader as never} onNavigate={onNavigate} /> : <div className="route-loading" aria-busy="true" />;
}

function resolveRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  if (clean === "/vision") return "/vision";
  if (clean === "/services") return "/services";
  if (clean === "/projects") return "/projects";
  if (["/legal", "/policy", "/terms", "/privacy", "/privacy-policy", "/refunds", "/refund-policy", "/cookies", "/copyright"].includes(clean)) return "/legal";
  if (clean === "/start" || clean === "/startplan") return "/start";
  if (clean === "/aidenshoroz") return "/aidenshoroz";
  if (clean === "/kodaai") {
    if (typeof window !== "undefined" && window.location.pathname.toLowerCase().replace(/\/+$/, "") === "/kodaai") window.location.replace(KODA_APP_URL);
    return "/kodaai";
  }
  if (clean === "/academy") return "/academy";
  if (clean === "/shajidbinkhorshed") return "/shajidbinkhorshed";
  if (clean === "/shahmirahmedriddo") return "/shahmirahmedriddo";
  if (clean === "/") return "/";
  return "/404";
}

function getStartMode(search: string): "project" | "meeting" {
  return new URLSearchParams(search).get("mode") === "meeting" ? "meeting" : "project";
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => resolveRoute(window.location.pathname));
  const [startMode, setStartMode] = useState<"project" | "meeting">(() => getStartMode(window.location.search));
  // Load the chat assistant only once the page has finished and the browser is idle
  const [assistantReady, setAssistantReady] = useState(false);
  // "Ask KodaAi" buttons open the chat, loading it first if the browser has not yet
  const [askSignal, setAskSignal] = useState(0);
  const askKoda = useCallback(() => { setAssistantReady(true); setAskSignal((n) => n + 1); }, []);
  const heroRef = useRef<HTMLDivElement | null>(null);
  useSpotlight();
  useHeroTilt(heroRef);
  useEffect(() => {
    // Chat JS stays off the critical path: load on first interaction, or 8s after load
    let t = 0;
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;
    const go = () => {
      setAssistantReady(true);
      cleanup();
    };
    const later = () => { t = window.setTimeout(go, 8000); };
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener("load", later);
      window.clearTimeout(t);
    };
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return cleanup;
  }, []);

  useEffect(() => {
    // Same title and description as the prerendered head (src/seo.ts), so Google's rendered page keeps them
    const meta = ROUTE_META[route];
    document.title = meta.title;
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute("content", meta.description);
    // Self-referencing canonical per route; aliases (/AidenShoroz, /policy, /terms, /startplan) fold into their main route
    const href = `${SITE_URL}${route === "/" ? "/" : (CANONICAL_PATH[route] ?? route)}`;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (route === "/404") {
      canonical?.remove();
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.appendChild(robots);
      }
      robots.content = "noindex";
    } else {
      if (robots) robots.content = ROBOTS;
      if (canonical) canonical.href = href;
      else {
        const link = document.createElement("link");
        link.rel = "canonical";
        link.href = href;
        document.head.appendChild(link);
      }
      if (ogUrl) ogUrl.content = href;
    }
  }, [route]);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextRoute = resolveRoute(url.pathname);
    if (nextRoute === "/kodaai") { window.location.assign(KODA_APP_URL); return; }
    if (nextRoute === "/start") setStartMode(getStartMode(url.search));
    window.history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setRoute(nextRoute);

    if (url.hash) {
      const id = url.hash.slice(1);
      // the target page may still be loading its chunk: wait for the anchor (up to ~2s)
      let tries = 0;
      const seek = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
        else if (tries++ < 40) window.setTimeout(seek, 50);
      };
      window.setTimeout(seek, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
      setStartMode(getStartMode(window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      {route !== "/start" && <SiteHeader route={route} onNavigate={navigate} />}

      <main id="content">
        <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
        {route === "/vision" && <VisionPage onNavigate={navigate} />}
        {route === "/services" && <ServicesPage onNavigate={navigate} />}
        {route === "/projects" && <ProjectsPage onNavigate={navigate} />}
        {route === "/legal" && <LegalPage onNavigate={navigate} />}
        {route === "/aidenshoroz" && <AidenShorozPage onNavigate={navigate} />}
        {route === "/kodaai" && <KodaAiPage onNavigate={navigate} onAsk={askKoda} />}
        {route === "/academy" && <AcademyPage onNavigate={navigate} />}
        {(route === "/shajidbinkhorshed" || route === "/shahmirahmedriddo") && <LeaderRoute route={route} onNavigate={navigate} />}
        {route === "/404" && <NotFoundPage onNavigate={navigate} />}
        {route === "/start" && <StartProjectPage key={startMode} initialMode={startMode} onNavigate={navigate} />}
        </Suspense>

        {route === "/" && (
          <>
            {/* Hero: original dark bento frame */}
            <section className="hero shell" id="top">
              <div className="hero-frame" data-dark-surface ref={heroRef}>
                <div className="hero-grid">
                  <div className="hero-copy">
                    <span className="eyebrow">Independent digital studio</span>
                    <h1><SplitWords text="Technology that connects. Solutions that" /> <em><SplitWords text="last." start={6} /></em></h1>
                    <p className="hero-sub">
                      We build for industrial operators and businesses on day one. Never the middle. Our work isn&apos;t for everyone, and it was never meant to be.
                    </p>
                    <div className="actions">
                      <a className="pill-button dark-pill" href="/start" onClick={link("/start")}>
                        Start a project <Arrow diagonal />
                      </a>
                      <a className="pill-button outline-pill" href="/services" onClick={link("/services")}>
                        Explore services <Arrow diagonal />
                      </a>
                    </div>
                  </div>

                  <div className="hero-art">
                    <img src="/images/illustrations/anqarion-developer-building-product.webp" srcSet="/images/illustrations/anqarion-developer-building-product-480.webp 480w, /images/illustrations/anqarion-developer-building-product-640.webp 640w, /images/illustrations/anqarion-developer-building-product-960.webp 960w, /images/illustrations/anqarion-developer-building-product.webp 1135w" sizes="(max-width: 600px) calc(100vw - 48px), (max-width: 1100px) 46vw, 44vw" alt="Developer building a digital product with Anqarion" width="1135" height="887" fetchPriority="high" />
                  </div>

                  <a className="hero-vision-tile" href="/vision" onClick={link("/vision")} data-spot>
                    <span className="tile-top"><span>Our vision</span><Arrow diagonal /></span>
                    <span className="tile-bottom">
                      <strong>The web should feel <em>alive.</em></strong>
                      <span>Read what we believe &amp; how we build</span>
                    </span>
                  </a>

                  <div className="hero-notes">
                    <div className="hero-note" data-spot>
                      <span className="note-tag">Full stack</span>
                      <strong>Week one live previews</strong>
                      <span>React, TypeScript, Node.js &amp; Django shipped to staging from week one.</span>
                    </div>
                    <LiveVitalsNote />
                    <div className="hero-note" data-spot>
                      <span className="note-tag">Infrastructure</span>
                      <strong>Zero downtime releases</strong>
                      <span>AWS, Docker, Redis &amp; automated daily backups configured for production scale.</span>
                    </div>
                    <a className="hero-note hero-note-accent" href="/start?mode=meeting" onClick={link("/start?mode=meeting")}>
                      <span className="note-tag">Direct team</span>
                      <strong>Senior engineers, zero bloat</strong>
                      <span>Talk directly with the builders. Clear reply &amp; scope within 24h.</span>
                      <span className="note-link">Book a call <Arrow diagonal /></span>
                    </a>
                  </div>
                </div>
                <PixelDissolve />
              </div>
            </section>

            {/* Manifesto: each word inks in as the line scrolls through the viewport (CSS scroll-driven) */}
            <section className="manifesto shell" aria-labelledby="manifesto-title">
              <h2 id="manifesto-title" className="manifesto-kicker">Foundations before features</h2>
              <p className="manifesto-text">
                {MANIFESTO.split(" ").map((w, i, all) => (
                  <Fragment key={i}>
                    <span style={{ "--i": i, "--n": all.length } as React.CSSProperties}>{w}</span>
                    {i < all.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </p>
              <a className="text-link" href="/vision" onClick={link("/vision")}>Read what we believe <Arrow diagonal /></a>
            </section>

            {/* Featured work */}
            <section className="section shell featured" id="featured">
              <div className="section-tag" aria-hidden="true" />
              <div className="section-head reveal">
                <h2>Shipped, live, and <em>fast.</em></h2>
                <p>Polrware, a winter outerwear storefront with interactive product views and an outfit builder. Drydown, a fragrance diary with instant search across 24,000+ scents. piven llya, a video editor's portfolio that streams every clip from Google Drive.</p>
              </div>
              <a className="featured-card reveal" href="/projects" onClick={link("/projects")} data-dark-surface data-spot>
                <div className="featured-shot">
                  <img src="/images/work/anqarion-polrware-storefront-tablet.webp" srcSet="/images/work/anqarion-polrware-storefront-tablet-760.webp 760w, /images/work/anqarion-polrware-storefront-tablet.webp 1467w" sizes="(max-width: 1100px) 94vw, 48vw" alt="Polrware storefront homepage on a tablet, built by Anqarion" width="1467" height="1072" loading="lazy" />
                </div>
                <div className="featured-info">
                  <span className="row-num">Ecommerce · Outerwear · 2026</span>
                  <strong className="featured-name">Polrware</strong>
                  <span className="featured-tagline">Winter clothing built for deep cold.</span>
                  <dl className="featured-scores">
                    <div><dt>Performance</dt><dd><Count value="95+" /></dd></div>
                    <div><dt>Accessibility</dt><dd><Count value="96+" /></dd></div>
                    <div><dt>Best Practices</dt><dd><Count value="100" /></dd></div>
                    <div><dt>SEO</dt><dd><Count value="100" /></dd></div>
                  </dl>
                  <span className="featured-link">View case study <Arrow diagonal /></span>
                </div>
              </a>
              <a className="featured-card is-flip is-drydown reveal" href="/projects" onClick={link("/projects")} data-dark-surface data-spot>
                <div className="featured-shot">
                  <img src="/images/work/anqarion-drydown-fragrance-diary-tablet.webp" srcSet="/images/work/anqarion-drydown-fragrance-diary-tablet-760.webp 760w, /images/work/anqarion-drydown-fragrance-diary-tablet.webp 1465w" sizes="(max-width: 1100px) 94vw, 48vw" alt="Drydown fragrance diary homepage on a tablet, built by Anqarion" width="1465" height="1074" loading="lazy" />
                </div>
                <div className="featured-info">
                  <span className="row-num">Catalogue · Web app · 2026</span>
                  <strong className="featured-name">Drydown</strong>
                  <span className="featured-tagline">A private diary for the fragrances you wear.</span>
                  <dl className="featured-scores">
                    <div><dt>Fragrances</dt><dd><Count value="24,000+" /></dd></div>
                    <div><dt>Search</dt><dd>Instant</dd></div>
                    <div><dt>Diary</dt><dd>Private</dd></div>
                    <div><dt>Built with</dt><dd>React</dd></div>
                  </dl>
                  <span className="featured-link">View case study <Arrow diagonal /></span>
                </div>
              </a>
              <a className="featured-card is-pllya reveal" href="/projects" onClick={link("/projects")} data-dark-surface data-spot>
                <div className="featured-shot">
                  <img src="/images/work/anqarion-piven-llya-video-editor-portfolio-homepage-1440.webp" srcSet="/images/work/anqarion-piven-llya-video-editor-portfolio-homepage-960.webp 960w, /images/work/anqarion-piven-llya-video-editor-portfolio-homepage-1440.webp 1440w" sizes="(max-width: 1100px) 94vw, 48vw" alt="piven llya video editor portfolio homepage, built by Anqarion" width="1440" height="900" loading="lazy" />
                </div>
                <div className="featured-info">
                  <span className="row-num">Portfolio · Video editor · 2026</span>
                  <strong className="featured-name" translate="no">piven llya</strong>
                  <span className="featured-tagline">A video editor's portfolio where the footage is the interface.</span>
                  <dl className="featured-scores">
                    <div><dt>Clips</dt><dd><Count value="141" /></dd></div>
                    <div><dt>Streams from</dt><dd>Drive</dd></div>
                    <div><dt>Dependencies</dt><dd>Zero</dd></div>
                    <div><dt>Name shader</dt><dd>ASCII</dd></div>
                  </dl>
                  <span className="featured-link">View case study <Arrow diagonal /></span>
                </div>
              </a>
            </section>

            {/* Who we build for */}
            <section className="section shell" id="who">
              <div className="section-tag">Who we build for</div>
              <div className="section-head reveal">
                <h2>Two kinds of business. <em>One might be yours.</em></h2>
                <p>Industrial companies whose work has outgrown their website, and new businesses ready to launch on solid ground. Both get the same core: secure system design, data structures built to resist breaches and SEO scores that get you found. If either sounds familiar, you are in the right place.</p>
              </div>
              <div className="who-grid reveal-stagger">
                <article className="who-card is-industrial" data-spot>
                  <span className="row-num">Industrial</span>
                  <h3>Your work is solid. Your website should be too.</h3>
                  <p>Manufacturers, factories, engineering firms and suppliers. Buyers judge you online long before they pick up the phone. We design industrial websites that earn trust in seconds, show what you can really do and turn visitors into quote requests. Secure architecture keeps your client and pricing data locked down, and SEO scores in the high 90s put you in front of buyers searching for exactly what you make.</p>
                  <ul className="chips">
                    <li>Secure data architecture</li>
                    <li>Product catalogues</li>
                    <li>Quote requests</li>
                    <li>95+ SEO scores</li>
                  </ul>
                </article>
                <article className="who-card is-founders">
                  <span className="row-num">Day one</span>
                  <h3>Start right. Grow without rebuilding.</h3>
                  <p>Launching a business is hard enough. We take the foundation off your plate: brand, website, hosting, backups and full ownership, on a system designed to stay secure as you scale, with SEO built in from the first line of code. So every customer you win from day one lands somewhere that looks ready for them.</p>
                  <ul className="chips">
                    <li>Brand &amp; launch website</li>
                    <li>Scalable system design</li>
                    <li>SEO built in</li>
                    <li>100% yours</li>
                  </ul>
                </article>
                <article className="who-card is-mirror">
                  <div>
                    <span className="row-num">Sound familiar?</span>
                    <h3>You have been meaning to fix this.</h3>
                    <p>The outdated site you avoid sending to clients. The launch you keep pushing back. The quiet worry about who can reach your data. The quotes going to competitors who simply rank higher and look more established. One short conversation is usually all it takes to see the way forward.</p>
                  </div>
                  <a className="pill-button dark-pill" href="/start" onClick={link("/start")}>Start a project <Arrow diagonal /></a>
                </article>
              </div>
            </section>

            {/* Services */}
            <section className="section shell" id="services">
              <div className="section-tag" aria-hidden="true" />
              <div className="section-head reveal">
                <h2>Technology should feel like <em>progress.</em></h2>
              </div>
              <div className="services-grid reveal-stagger">
                {serviceSlides.map((s) => (
                  <article className={`service-card is-${s.theme}`} key={s.number} {...(s.theme === "dark" ? { "data-spot": "" } : {})}>
                    {s.image === "/images/illustrations/anqarion-growth-metrics.png" ? (
                      <div className="service-visual">
                        <MetricsTiles />
                      </div>
                    ) : s.image ? (
                      <div className="service-visual">
                        <img src={s.image} srcSet={SRCSETS[s.image]} sizes="(max-width: 900px) 94vw, 50vw" alt={`${s.title} illustration by Anqarion`} loading="lazy" width={IMG_DIMS[s.image][0]} height={IMG_DIMS[s.image][1]} />
                      </div>
                    ) : (
                      <strong className="service-big" aria-hidden="true">100%</strong>
                    )}
                    <div className="service-copy">
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                      <ul className="chips">
                        {s.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Capabilities */}
            <section className="capabilities shell" id="capabilities">
              <div className="capabilities-intro reveal">
                <div className="section-tag" aria-hidden="true" />
                <h2>One studio. The complete <em>system.</em></h2>
                <p>We connect product strategy, interface design, engineering and infrastructure, so every decision supports the same outcome.</p>
              </div>
              <div className="capability-list reveal-stagger">
                {capabilityModules.map((mod) => (
                  <article key={mod.num}>
                    <div>
                      <h3>{mod.title}</h3>
                      <p>{mod.desc}</p>
                    </div>
                    <ul className="chips">
                      {mod.items.map((item) => <TechChip key={item} label={item} />)}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            {/* Measured quality */}
            <section className="work shell" id="work">
              <div className="dark-panel" data-dark-surface>
                <div className="section-tag inverse" aria-hidden="true" />
                <div className="work-layout">
                  <div className="work-statement reveal">
                    <h2>Built for impact. Designed to <em>last.</em></h2>
                    <p>One senior, focused team from strategy through launch. Fewer handoffs. Better decisions. Stronger products. Every launch targets a 90+ Lighthouse score.</p>
                    <a className="pill-button light-pill" href="/start" onClick={link("/start")}>
                      Start a project <Arrow diagonal />
                    </a>
                  </div>
                  <div className="modular-grid reveal-stagger">
                    <div className="module module-violet" data-spot>
                      <strong>Clarity over clutter</strong>
                      <p>Minimal interfaces built to convert, not distract.</p>
                    </div>
                    <a className="module module-arrow" href="/vision" onClick={link("/vision")}>
                      <span className="tile-top"><span>Our vision</span><Arrow diagonal /></span>
                      <strong>What we believe</strong>
                    </a>
                    <div className="module module-copy" data-spot>
                      <i aria-hidden="true">+</i>
                      <strong>Senior attention</strong>
                      <p>Direct access to the people doing the work.</p>
                    </div>
                    <div className="module module-uptime" data-spot>
                      <span>Uptime &amp; Delivery</span>
                      <strong><Count value="99.99" /><small>%</small></strong>
                      <p>Zero downtime CI/CD, active SSL &amp; daily backups.</p>
                    </div>
                    <div className="module module-copy" data-spot>
                      <i aria-hidden="true">+</i>
                      <strong>Built to evolve</strong>
                      <p>Systems that support the next move, not just launch day.</p>
                    </div>
                  </div>
                </div>
                <div className="score-grid reveal-stagger">
                  {scores.map((s) => (
                    <article key={s.label} data-spot>
                      <span>{s.label}</span>
                      <strong><Count value={s.value} /></strong>
                      <p>{s.text}</p>
                    </article>
                  ))}
                </div>
                <PixelDissolve />
              </div>
            </section>

            {/* Process */}
            <section className="section shell" id="process">
              <div className="section-tag">The process</div>
              <div className="section-head reveal">
                <h2>From question to <em>outcome.</em></h2>
                <p>No theatre. No mystery. Just a tight, collaborative process with visible progress from week one.</p>
              </div>
              <ol className="process-grid reveal-stagger">
                {processSteps.map((step) => (
                  <li key={step.num}>
                    <span className="row-num">{step.badge}</span>
                    <h3>{step.title}</h3>
                    <h4>{step.headline}</h4>
                    <p>{step.text}</p>
                    <ul className="chips">
                      {step.deliverables.map((d) => <li key={d}>{d}</li>)}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>

          </>
        )}
        {route !== "/start" && <ContactCTA onNavigate={navigate} />}
      </main>

      <SiteFooter onNavigate={navigate} route={route} />
      {assistantReady && !FRAMED && route !== "/start" && (
        <Suspense fallback={null}>
          <SiteAssistant onNavigate={navigate} askSignal={askSignal} />
        </Suspense>
      )}
    </>
  );
}
