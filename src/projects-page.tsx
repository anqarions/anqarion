import { useState } from "react";
import { ArrowDownIcon, ImageSquareIcon, PlayIcon } from "@phosphor-icons/react";
import { Arrow, Crumbs } from "./components";
import { DeviceScreen, IPhoneArt, MacBookArt } from "./devices";

/*
 * Selected work. Device frames show static screenshots by default (fast, nothing third party loads);
 * "Try it live" swaps in the real site where it allows framing. Third party content inside the
 * screenshots (brand product photos, brand names) has been blurred out of the image files.
 */

const W = "/images/work";

const PROJECTS = [
  {
    id: "polrware",
    name: "Polrware",
    category: "Ecommerce storefront",
    year: "2026",
    url: "https://polrware.vercel.app/",
    domain: "polrware.vercel.app",
    tagline: "Winter clothing built for deep cold.",
    desc: "An interactive winter outerwear and alpine equipment storefront, field tested above the Arctic Circle. It features jacket previews that turn on hover, a custom Build a Look outfit builder, and fast category browsing.",
    stack: ["React", "TypeScript", "Vite", "Interactive UI"],
    palette: [
      { color: "#f4f4f0", label: "Snow paper (#f4f4f0)" },
      { color: "#0a0a09", label: "Obsidian ink (#0a0a09)" },
      { color: "#7dd3fc", label: "Arctic ice (#7dd3fc)" },
    ],
    metrics: [
      { label: "Performance", value: "95+" },
      { label: "Accessibility", value: "96+" },
      { label: "Best Practices", value: "100" },
      { label: "SEO", value: "100" },
    ],
    highlights: [
      "Interactive product cards with jacket views that turn on hover, plus Quick Add",
      "Custom Build a Look outfit configurator paired with a persistent Bag",
      "Curated catalog spanning 10 jackets, 16 alpine helmets, and winter boots",
      "Editorial typography on a warm off white surface designed for fast browsing",
    ],
    surface: "#f4f4f0",
    dark: false,
    embeddable: true,
    desktop: { src: `${W}/anqarion-polrware-storefront-homepage.jpg`, srcSet: `${W}/anqarion-polrware-storefront-homepage-960.webp 960w, ${W}/anqarion-polrware-storefront-homepage-1440.webp 1440w` },
    mobile: `${W}/anqarion-polrware-storefront-mobile.jpg`,
    thumb: `${W}/anqarion-polrware-storefront-thumb.webp`,
  },
  {
    id: "drydown",
    name: "Drydown",
    category: "Catalogue web app",
    year: "2026",
    url: "https://drydown.space",
    domain: "drydown.space",
    tagline: "A private perfume vault for logging, cataloguing and savouring every scent.",
    desc: "Curated fragrance archive spanning houses, notes, and personal scent wardrobes, built with distraction free editorial typography and rapid search across thousands of entries.",
    stack: ["React", "TypeScript", "Search Index", "Archive UX"],
    palette: [
      { color: "#faf7f2", label: "Parchment (#faf7f2)" },
      { color: "#1c1917", label: "Espresso ink (#1c1917)" },
      { color: "#b45309", label: "Amber note (#b45309)" },
    ],
    metrics: [] as Array<{ label: string; value: string }>,
    highlights: [
      "Curated archive of fragrances, perfume houses, and olfactory notes",
      "Personal scent diary and private collection wardrobe management",
      "Fast instant search across 24,000+ cataloged items with clean filtering",
      "Minimalistic editorial layout centered on discovery and readability",
    ],
    surface: "#faf7f2",
    dark: false,
    // drydown.space sends X-Frame-Options: DENY, so it can only be shown as screenshots
    embeddable: false,
    desktop: { src: `${W}/anqarion-drydown-fragrance-diary-homepage.jpg`, srcSet: undefined as string | undefined },
    mobile: `${W}/anqarion-drydown-fragrance-diary-mobile.jpg`,
    thumb: `${W}/anqarion-drydown-fragrance-diary-thumb.webp`,
  },
  {
    id: "pivenllya",
    name: "piven llya",
    category: "Video editor portfolio",
    year: "2026",
    url: "https://pllya.vercel.app/",
    domain: "pllya.vercel.app",
    tagline: "A video editor’s portfolio where the footage is the interface.",
    desc: "Portfolio for Mansib, a solo video editor. His own clips play inside the letters of his name as a live ASCII shader, and every video on the site streams straight from his Google Drive, so new work goes live the moment it lands in the folder.",
    stack: ["Node.js", "WebGL", "Google Drive streaming", "Zero dependencies"],
    palette: [
      { color: "#0b0a09", label: "Night (#0b0a09)" },
      { color: "#f2efe9", label: "Bone (#f2efe9)" },
      { color: "#d4f665", label: "Lime cut (#d4f665)" },
    ],
    metrics: [] as Array<{ label: string; value: string }>,
    highlights: [
      "Name rendered as a live WebGL ASCII shader with real footage inside the letters and a cursor lens",
      "141 clips streamed on demand from one Google Drive folder, nothing cached or re uploaded",
      "Pinned horizontal timeline of 21 hand picked clips where only the clip under the playhead streams",
      "Custom Node server with its own router and zero dependencies, about 200 KB of code in total",
    ],
    surface: "#141210",
    dark: true,
    embeddable: true,
    desktop: { src: `${W}/anqarion-piven-llya-video-editor-portfolio-homepage.jpg`, srcSet: `${W}/anqarion-piven-llya-video-editor-portfolio-homepage-960.webp 960w, ${W}/anqarion-piven-llya-video-editor-portfolio-homepage-1440.webp 1440w` },
    mobile: `${W}/anqarion-piven-llya-video-editor-portfolio-mobile.jpg`,
    thumb: `${W}/anqarion-piven-llya-video-editor-portfolio-thumb.webp`,
  },
];

type Project = (typeof PROJECTS)[number];

function CaseStudy({ project, onNavigate, first }: { project: Project; onNavigate: (to: string) => void; first?: boolean }) {
  const [live, setLive] = useState(false);
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <article className={`case${project.dark ? " is-dark-stage" : ""}`} id={project.id} aria-labelledby={`${project.id}-title`}>
      <div className="case-stage" style={{ "--stage": project.surface } as React.CSSProperties}>
        <div className="stage-toolbar">
          <a className="stage-url" href={project.url} target="_blank" rel="noreferrer">
            <span translate="no">{project.domain}</span>
            <Arrow diagonal />
          </a>
          {project.embeddable && (
            <button type="button" className="stage-live" aria-pressed={live} onClick={() => setLive((v) => !v)}>
              {live ? <ImageSquareIcon size={16} aria-hidden="true" /> : <PlayIcon size={16} weight="fill" aria-hidden="true" />}
              {live ? "Show screenshot" : "Try it live"}
            </button>
          )}
        </div>
        <div className="device-stage">
          <div className="device-mac">
            <DeviceScreen
              logicalWidth={1440}
              title={`${project.name} live on a laptop`}
              src={project.url}
              shot={project.desktop.src}
              shotSet={project.desktop.srcSet}
              sizes="(max-width: 1100px) 80vw, 900px"
              live={live}
              priority={first}
              alt={`${project.name} homepage on a laptop, built by Anqarion`}
            />
            <MacBookArt />
          </div>
          <div className="device-phone">
            <DeviceScreen
              logicalWidth={393}
              title={`${project.name} live on a phone`}
              src={project.url}
              shot={project.mobile}
              sizes="(max-width: 900px) 24vw, 260px"
              live={live}
              alt={`${project.name} on a phone, built by Anqarion`}
            />
            <IPhoneArt />
          </div>
        </div>
      </div>

      <div className="case-body">
        <div className="case-main">
          <p className="case-meta">{project.category}, {project.year}</p>
          <h2 id={`${project.id}-title`} translate="no">{project.name}</h2>
          <p className="case-tagline">{project.tagline}</p>
          <p className="case-desc">{project.desc}</p>
          <div className="actions">
            <a className="pill-button dark-pill" href={project.url} target="_blank" rel="noreferrer">
              Open live site <Arrow diagonal />
            </a>
            <a className="text-link" href="/start" onClick={link("/start")}>
              Build something similar <Arrow diagonal />
            </a>
          </div>
        </div>

        <dl className="case-facts">
          {project.metrics.length > 0 && (
            <div>
              <dt>Lighthouse</dt>
              <dd className="case-scores">
                {project.metrics.map((m) => (
                  <span key={m.label}><strong>{m.value}</strong>{m.label}</span>
                ))}
              </dd>
            </div>
          )}
          <div>
            <dt>What we built</dt>
            <dd>
              <ul className="case-list">
                {project.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
          <div>
            <dt>Palette</dt>
            <dd className="case-palette">
              {project.palette.map((sw) => (
                <span key={sw.label}><i style={{ background: sw.color }} aria-hidden="true" />{sw.label}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

export function ProjectsPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  return (
    <div className="subpage shell projects-page">
      <Crumbs current="Projects" onNavigate={onNavigate} />

      <header className="work-head">
        <h1>Shipped products, engineered to <em>convert.</em></h1>
        <p className="lead">Three live products, each audited for speed, accessibility and search before handoff.</p>
      </header>

      <nav className="work-index" aria-label="Projects on this page">
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>
                <img src={p.thumb} alt="" width="240" height="150" />
                <span>
                  <strong translate="no">{p.name}</strong>
                  <small>{p.category}</small>
                </span>
                <ArrowDownIcon size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="case-list">
        {PROJECTS.map((p, i) => <CaseStudy key={p.id} project={p} onNavigate={onNavigate} first={i === 0} />)}
      </div>

      <p className="work-next">
        Every build stands on the same foundations.{" "}
        <a href="/services" onClick={(e) => { e.preventDefault(); onNavigate("/services"); }}>See what is included</a>.
      </p>
    </div>
  );
}
