import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ORG_PROFILES } from "./seo";
import {
  ArrowCounterClockwiseIcon,
  CaretRightIcon,
  ChatCircleDotsIcon,
  PaperPlaneRightIcon,
  EnvelopeSimpleIcon,
  GaugeIcon,
  MagnifyingGlassIcon,
  RobotIcon,
  ShieldCheckIcon,
  UserIcon,
  WhatsappLogoIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";

/* ---------- Tech chips ---------- */

/**
 * Plain text chip. Third party logos (framework, cloud and platform marks) were removed on purpose:
 * naming a tool is fine, reproducing its trademarked logo is a copyright and trademark risk.
 */
export function TechChip({ label }: { label: string }) {
  return (
    <li className="tech-chip">
      <span>{label}</span>
    </li>
  );
}

/* ---------- Breadcrumbs ---------- */

/** Visible trail that mirrors the BreadcrumbList JSON-LD the prerender writes for every subpage. */
export function Crumbs({ current, onNavigate }: { current: string; onNavigate: (to: string) => void }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate("/"); }}>Home</a>
          <CaretRightIcon size={12} weight="bold" aria-hidden="true" />
        </li>
        <li><span aria-current="page">{current}</span></li>
      </ol>
    </nav>
  );
}

/* ---------- MetricsTiles ---------- */

const TILES: Array<{ value: string; label: string; icon: Icon; tone: string; wide?: boolean }> = [
  { value: "90+", label: "Performance", icon: GaugeIcon, tone: "magenta", wide: true },
  { value: "95+", label: "Accessibility", icon: UserIcon, tone: "blue" },
  { value: "100", label: "Security", icon: ShieldCheckIcon, tone: "green" },
  { value: "100", label: "SEO", icon: MagnifyingGlassIcon, tone: "forest" },
  { value: "2/3", label: "Agentic", icon: RobotIcon, tone: "violet" },
];

/** Benchmark tiles (replaces the empty growth-metrics illustration). */
export function MetricsTiles() {
  return (
    <div className="metrics-tiles" role="list" aria-label="Production quality benchmarks">
      {TILES.map(({ value, label, icon: I, tone, wide }) => (
        <div key={label} role="listitem" className={`metric-tile is-${tone}${wide ? " is-wide" : ""}`}>
          <I size={wide ? 30 : 24} weight="bold" aria-hidden="true" />
          <span className="metric-body">
            <strong>{value}</strong>
            <span>{label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------- PixelDissolve ---------- */

/**
 * Scroll-linked pixel dissolve: the page colour eats upward into the parent
 * (a dark section) in square "bits" as it scrolls out of view, with coloured
 * accent pixels flickering along the advancing edge.
 *
 * Render it as the last child of a `position: relative; overflow: hidden` dark
 * container. Pure canvas, redrawn only while the parent is on screen.
 */
const ACCENTS = ["#2fe57a", "#8ff2b7", "#ffffff", "#0a0a0a", "#2fe57a"];

// deterministic per-cell noise so the pattern is stable between frames
function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function PixelDissolve({
  fill = "#ffffff",
  columns = 28,
  start = 0,
  end = 0.6,
}: {
  /** colour that eats into the section (the page background below it) */
  fill?: string;
  /** number of pixel columns across the width */
  columns?: number;
  /** how far the parent's bottom edge has risen up the viewport (0..1 of its height) when the dissolve begins and completes */
  start?: number;
  end?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let visible = false;
    let lastLevel = -1;
    // cells that sit over text stay clear so copy remains readable mid-dissolve
    let mask: Uint8Array | null = null;
    let maskKey = "";
    // rows (from the bottom) the dissolve may use: only the empty band below the content
    let bandRows = 0;
    const buildMask = (w: number, h: number, cell: number, rows: number) => {
      const key = `${w}x${h}x${columns}`;
      if (mask && maskKey === key) return;
      maskKey = key;
      mask = new Uint8Array(rows * columns);
      const origin = parent.getBoundingClientRect();
      let contentBottom = 0;
      for (const child of Array.from(parent.children)) {
        if (child === canvas) continue;
        contentBottom = Math.max(contentBottom, child.getBoundingClientRect().bottom - origin.top);
      }
      bandRows = Math.max(1, Math.floor((h - contentBottom) / cell));
      const walker = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const pad = 4;
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent || !n.textContent.trim()) continue;
        range.selectNodeContents(n);
        for (const r of Array.from(range.getClientRects())) {
          if (!r.width || !r.height) continue;
          const x0 = r.left - origin.left - pad, x1 = r.right - origin.left + pad;
          const yTop = r.top - origin.top - pad, yBot = r.bottom - origin.top + pad;
          const c0 = Math.max(0, Math.floor(x0 / cell)), c1 = Math.min(columns - 1, Math.floor(x1 / cell));
          // rows count up from the bottom edge
          const r0 = Math.max(0, Math.floor((h - yBot) / cell)), r1 = Math.min(rows - 1, Math.floor((h - yTop) / cell));
          for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) mask[rr * columns + cc] = 1;
        }
      }
    };
    const invalidate = () => { maskKey = ""; lastLevel = -1; schedule(); };

    const draw = () => {
      frame = 0;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width;
      const h = rect.height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        lastLevel = -1;
      }

      // progress: how far the section's bottom edge (where the band lives) has risen up the viewport
      const vh = window.innerHeight || 1;
      const raw = (vh - rect.bottom) / vh;
      const p = Math.min(1, Math.max(0, (raw - start) / (end - start)));

      const cell = w / columns;
      const rows = Math.ceil(h / cell);
      buildMask(w, h, cell, rows);
      const jitter = Math.min(2.5, bandRows); // how ragged the front is, in rows
      const level = p * (bandRows + jitter);
      const quant = Math.round(level * 20) / 20; // skip redundant redraws
      if (quant === lastLevel) return;
      lastLevel = quant;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (level <= 0) return;

      for (let r = 0; r < bandRows; r++) {
        // r = 0 is the bottom row
        const y = h - (r + 1) * cell;
        for (let c = 0; c < columns; c++) {
          const n = hash(c, r, 7);
          const depth = r + n * jitter;
          const x = c * cell;
          if (mask && mask[r * columns + c]) continue;
          if (depth < level) {
            const nearFront = depth > level - 1.8;
            if (nearFront && hash(c, r, 13) < 0.42) {
              ctx.fillStyle = ACCENTS[Math.floor(hash(c, r, 29) * ACCENTS.length)];
            } else {
              ctx.fillStyle = fill;
            }
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell) + 1, Math.ceil(cell) + 1);
          } else if (depth < level + 1.2 && hash(c, r, 41) < 0.2) {
            // scattered bits just ahead of the front
            ctx.fillStyle = ACCENTS[Math.floor(hash(c, r, 53) * ACCENTS.length)];
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell) + 1, Math.ceil(cell) + 1);
          }
        }
      }
    };

    const schedule = () => {
      if (visible && !frame) frame = window.requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible) schedule();
    });
    io.observe(parent);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    const ro = new ResizeObserver(invalidate);
    ro.observe(parent);
    document.fonts?.ready.then(invalidate);
    frame = window.requestAnimationFrame(draw); // first read on the next frame, not mid-commit (avoids forced reflow)

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", invalidate);
      ro.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [fill, columns, start, end]);

  return <canvas ref={canvasRef} className="pixel-dissolve" aria-hidden="true" />;
}

/* ---------- Layout ---------- */

export type RoutePath = "/" | "/vision" | "/services" | "/projects" | "/legal" | "/start" | "/aidenshoroz" | "/kodaai" | "/academy" | "/shajidbinkhorshed" | "/shahmirahmedriddo" | "/404";

export const Arrow = ({ diagonal = false }: { diagonal?: boolean }) => (
  <svg className="arrow-icon" viewBox="0 0 20 20" aria-hidden="true">
    <path d={diagonal ? "M5 15 15 5M7 5h8v8" : "M3 10h13M11 5l5 5-5 5"} />
  </svg>
);

const NAV_ITEMS: Array<{ label: string; href: RoutePath }> = [
  { label: "Home", href: "/" },
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Academy", href: "/academy" },
  { label: "Legal", href: "/legal" },
];

interface HeaderProps {
  route: RoutePath;
  onNavigate: (to: string) => void;
}

/**
 * Scroll state for the header: `scrolled` past the top (solid background) and
 * `hidden` while scrolling down. rAF-throttled passive listener; state only
 * changes when a threshold flips, so React re-renders are rare.
 */
function useHeaderScroll(locked: boolean) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = -1; // first read happens inside rAF, never synchronously on mount (avoids forced reflow)
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (lastY < 0) lastY = y;
      const delta = y - lastY;
      setScrolled(y > 24);
      if (y < 120) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      if (Math.abs(delta) > 6) lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return { scrolled, hidden: hidden && !locked };
}

export function SiteHeader({ route, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusInside, setFocusInside] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  const { hidden } = useHeaderScroll(menuOpen || focusInside);

  /* Same layout rendered twice: once as gooey background blobs (aria-hidden),
     once as the real interactive content on top, so sizes always match. */
  const segments = (bg: boolean) => (
    <>
      <div className="seg seg-logo">
        {bg ? <span className="seg-fill" /> : (
          <a href="/" onClick={(e) => handleLink(e, "/")}>
            <img src="/images/brand/anqarion-logo-64.png?v=2" srcSet="/images/brand/anqarion-logo-64.png?v=2 1x, /images/brand/anqarion-logo-96.png?v=2 3x" alt="Anqarion home" width="30" height="30" />
          </a>
        )}
      </div>
      <div className="seg seg-links">
        <div className="seg-ring">
          {NAV_ITEMS.map((item, i) => (
            <span key={item.href} className="nav-item">
              {i > 0 && <i className="nav-divider" aria-hidden="true" />}
              {bg ? <span className="nav-link">{item.label}</span> : (
                <a
                  className="nav-link"
                  href={item.href}
                  aria-current={route === item.href ? "page" : undefined}
                  onClick={(e) => handleLink(e, item.href)}
                >
                  {item.label}
                </a>
              )}
            </span>
          ))}
        </div>
      </div>
      <div className="seg seg-cta">
        <div className="seg-ring">
          {bg ? <span className="nav-cta">Start a project</span> : (
            <a className="nav-cta" href="/start" onClick={(e) => handleLink(e, "/start")}>Start a project</a>
          )}
        </div>
      </div>
      <div className="seg seg-menu">
        {bg ? <span className="seg-fill" /> : (
          <button
            className={`menu-button${menuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span /><span />
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      <header
        className={`pill-nav${hidden ? " is-hidden" : ""}`}
        onFocus={() => setFocusInside(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusInside(false); }}
      >
        <svg className="goo-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <filter id="nav-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
          </filter>
        </svg>
        <div className="pill-row pill-bg" aria-hidden="true" inert>{segments(true)}</div>
        <nav className="pill-row pill-fg" aria-label="Primary navigation">{segments(false)}</nav>
      </header>

      <nav
        id="mobile-menu"
        className={`mobile-menu${menuOpen ? " is-open" : ""}`}
        aria-label="Mobile navigation"
        inert={!menuOpen}
      >
        {NAV_ITEMS.map((item) => (
          <a key={item.href} href={item.href} onClick={(e) => handleLink(e, item.href)}>
            {item.label}<Arrow diagonal />
          </a>
        ))}
        <a href="/start" onClick={(e) => handleLink(e, "/start")}>
          Start a project<Arrow diagonal />
        </a>
        <a className="mobile-contact" href="mailto:hello@anqariondevs.com">hello@anqariondevs.com</a>
      </nav>
    </>
  );
}

/** Shared closing call to action, shown above the footer on every page. */
export function ContactCTA({ onNavigate }: { onNavigate: (to: string) => void }) {
  const circle = useRef<HTMLAnchorElement | null>(null);
  useMagnet(circle);
  return (
    <section className="about shell" id="about">
      <div className="about-panel" data-dark-surface>
        <div className="about-copy">
          <span className="eyebrow light">Have something in mind?</span>
          <h2>Let&apos;s build the thing people <em>remember.</em></h2>
          <p>Tell us what you&apos;re working on. We&apos;ll reply with a clear next step, usually within one business day.</p>
        </div>
        <a className="contact-circle" ref={circle} href="/start" onClick={(e) => { e.preventDefault(); onNavigate("/start"); }}>
          <span>Start a project</span><Arrow diagonal />
        </a>
        <img className="about-art" src="/images/illustrations/anqarion-team-vision.webp" srcSet="/images/illustrations/anqarion-team-vision-900.webp 900w, /images/illustrations/anqarion-team-vision.webp 1761w" sizes="(max-width: 900px) 94vw, 60vw" alt="A developer at work alongside friendly characters, an Anqarion illustration" loading="lazy" width="1761" height="578" />
      </div>
    </section>
  );
}

const FOOTER_PROJECTS: Array<{ name: string; url: string }> = [
  { name: "Polrware", url: "https://polrware.vercel.app/" },
  { name: "Drydown", url: "https://drydown.space" },
  { name: "piven llya", url: "https://pllya.vercel.app/" },
  { name: "Dearly", url: "https://heydearly.com/" },
];

const FOOTER_PAGES: Array<{ label: string; href: string }> = [
  { label: "Home", href: "/" },
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Legal", href: "/legal" },
  { label: "KodaAi", href: "https://kodaai-app.vercel.app" },
];

/** Aiden's LinkedIn profile URL. The icon renders only once this is filled in. */
const AIDEN_LINKEDIN = "https://www.linkedin.com/in/shafayet-islam-shoroz-a22405417/";
const AIDEN_WHATSAPP = "8801352569346";

const AIDEN_PROJECTS: Array<{ name: string; url: string }> = [
  { name: "Dearly", url: "https://heydearly.xyz/" },
  { name: "WishMe", url: "https://heywishme.vercel.app/" },
  { name: "img2mesh", url: "https://github.com/aidnth14/img2mesh" },
];

const AIDEN_CONTACTS: Array<{ label: string; href: string }> = [
  { label: "ceo@anqariondevs.com", href: "mailto:ceo@anqariondevs.com" },
  { label: "shafayets631@gmail.com", href: "mailto:shafayets631@gmail.com" },
];

/**
 * Online certificates completed on Coursera, issued by each university.
 * Text only: university and Coursera logos are their trademarks and are not shown.
 */
export const AIDEN_EDUCATION: Array<{ course: string; school: string; date: string; iso: string }> = [
  { course: "AI in Healthcare Capstone", school: "Stanford University", date: "Aug 21, 2026", iso: "2026-08-21" },
  { course: "Artificial Intelligence 101", school: "Harvard University", date: "Jun 25, 2026", iso: "2026-06-25" },
  { course: "Robotics: Autonomous Mobile Robots", school: "University of Pennsylvania", date: "Nov 7, 2025", iso: "2025-11-07" },
  { course: "HTML, CSS and JavaScript for Web Developers", school: "Johns Hopkins University", date: "Mar 9, 2024", iso: "2024-03-09" },
];

/** Profile links render as text, never as the platforms' logos. */
const ORG_SOCIALS: Array<{ label: string; href: string }> = [
  { label: "LinkedIn", href: ORG_PROFILES.linkedin },
  { label: "GitHub", href: ORG_PROFILES.github },
  { label: "Instagram", href: ORG_PROFILES.instagram },
];

const AIDEN_SOCIALS: Array<{ label: string; href: string }> = [
  { label: "Instagram", href: "https://www.instagram.com/aidnth14/" },
  { label: "LinkedIn", href: AIDEN_LINKEDIN },
  { label: "GitHub", href: "https://github.com/aidnth14" },
  { label: "Behance", href: "https://www.behance.net/aidenshoroz" },
  { label: "itch.io", href: "https://aiden-shoroz.itch.io/" },
];

/** Deep links into the legal hub, on every footer (payment providers and clients look for these). */
const FOOTER_LEGAL: Array<{ label: string; href: string }> = [
  { label: "Terms", href: "/legal#terms" },
  { label: "Privacy", href: "/legal#privacy" },
  { label: "Refunds", href: "/legal#refunds" },
  { label: "Copyright", href: "/legal#copyright" },
];

function FooterLegal({ go }: { go: (href: string) => (e: React.MouseEvent) => void }) {
  return (
    <nav className="footer-legal" aria-label="Legal">
      <span>© 2026 Anqarion, Bangladesh</span>
      {FOOTER_LEGAL.map((l) => (
        <a key={l.href} href={l.href} onClick={go(l.href)}>{l.label}</a>
      ))}
    </nav>
  );
}

/** Leader pages with their own footer: only the profiles each person has given us. */
const LEADER_FOOTERS: Partial<Record<RoutePath, { name: string; profiles: Array<{ label: string; href: string }> }>> = {
  "/shajidbinkhorshed": {
    name: "Shajid Bin Khorshed",
    profiles: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/shajid-bin-khorshed-8541a7356" },
      { label: "Instagram", href: "https://www.instagram.com/fazribnsabr27/" },
    ],
  },
  "/shahmirahmedriddo": {
    name: "Shahmir Ahmed Riddo",
    profiles: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/ahmed-shahmir-riddo-776092297/" },
      { label: "GitHub", href: "https://github.com/Shahmir-Riddo" },
      { label: "Instagram", href: "https://www.instagram.com/riddo.nt/" },
    ],
  },
};

export function SiteFooter({ onNavigate, route }: { onNavigate: (to: string) => void; route?: RoutePath }) {
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(href);
  };
  const isAiden = route === "/aidenshoroz";
  const leader = route ? LEADER_FOOTERS[route] : undefined;

  if (leader) {
    return (
      <footer className="site-footer">
        <div className="footer-panel is-compact is-leader" data-dark-surface>
          <img className="footer-mark" src="/images/brand/anqarion-logo-blue.webp" alt="Anqarion logo" width="256" height="241" loading="lazy" />
          <div className="footer-side footer-left">
            <div className="footer-list">
              <h2>Profiles</h2>
              <ul className="footer-projects">
                {leader.profiles.map((p) => (
                  <li key={p.href}><a href={p.href} target="_blank" rel="me noreferrer">{p.label}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="footer-center">
            <p className="footer-name" translate="no">{leader.name.toUpperCase()}</p>
          </div>
          <div className="footer-side footer-right" aria-hidden="true" />
          <FooterLegal go={go} />
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className={`footer-panel${isAiden ? " is-compact" : ""}`} data-dark-surface>
        <img className="footer-mark" src="/images/brand/anqarion-logo-blue.webp" alt="Anqarion logo" width="256" height="241" loading="lazy" />

        <div className="footer-side footer-left">
          {isAiden ? (
            <>
              <div className="footer-list">
                <h2>Education</h2>
                <ul className="footer-edu">
                  {AIDEN_EDUCATION.map((ed) => (
                    <li key={ed.course}>
                      <strong>{ed.course}</strong>
                      <span>{ed.school} · <time dateTime={ed.iso}>{ed.date}</time></span>
                    </li>
                  ))}
                </ul>
                <p className="footer-edu-via">Certificates issued through Coursera</p>
              </div>
            </>
          ) : (
            <>
              <div className="footer-list">
                <h2>Our projects</h2>
                <ul className="footer-projects">
                  {FOOTER_PROJECTS.map((p) => (
                    <li key={p.name}>
                      <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <nav className="footer-socials is-text" aria-label="Anqarion profiles">
                {ORG_SOCIALS.map((s) => (
                  <a key={s.href} href={s.href} target="_blank" rel="me noreferrer">{s.label}</a>
                ))}
              </nav>
            </>
          )}
        </div>

        <div className="footer-center">
          <p className="footer-name" translate="no">ANQARION</p>
          <div className="footer-actions">
            <a className="footer-btn is-light" href={isAiden ? "mailto:ceo@anqariondevs.com" : "mailto:hello@anqariondevs.com"}>
              <EnvelopeSimpleIcon size={18} weight="bold" aria-hidden="true" />
              {isAiden ? "Email Aiden" : "Email us"}
            </a>
            <a className="footer-btn is-dark" href={`https://wa.me/${isAiden ? AIDEN_WHATSAPP : "8801982607414"}`} target="_blank" rel="noreferrer">
              <WhatsappLogoIcon size={18} weight="bold" aria-hidden="true" />
              {isAiden ? "WhatsApp Aiden" : "WhatsApp us"}
            </a>
          </div>
          {isAiden && (
          <nav className="footer-socials is-text is-centered" aria-label="Aiden Shoroz profiles">
            {AIDEN_SOCIALS.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="me noreferrer">{s.label}</a>
            ))}
          </nav>
          )}
        </div>

        {isAiden ? (
          <div className="footer-side footer-right">
            <div className="footer-list">
              <h2>Projects</h2>
              <ul className="footer-projects">
                {AIDEN_PROJECTS.map((p) => (
                  <li key={p.name}>
                    <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-list">
              <h2>Contacts</h2>
              <ul className="footer-projects">
                {AIDEN_CONTACTS.map((c) => (
                  <li key={c.href}>
                    <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel={c.href.startsWith("http") ? "noreferrer" : undefined}>{c.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <nav className="footer-side footer-right" aria-label="Footer pages">
            <div className="footer-list">
              <h2>Pages</h2>
              <ul>
                {FOOTER_PAGES.map((p) => (
                  <li key={p.href}>
                    {p.href.startsWith("http") ? (
                      <a href={p.href} translate="no">{p.label}</a>
                    ) : p.href.endsWith(".pdf") ? (
                      <a href={p.href} target="_blank" rel="noopener">{p.label}</a>
                    ) : p.href === "/start" ? (
                      <a className="footer-start-btn" href={p.href} onClick={go(p.href)}>
                        {p.label} <Arrow diagonal />
                      </a>
                    ) : (
                      <a href={p.href} onClick={go(p.href)}>{p.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
        <FooterLegal go={go} />
      </div>
    </footer>
  );
}

/* ---------- ClickBurst ---------- */

/** Tiny ring + spark burst wherever a link or button is pressed. One listener, no React state. */
export function ClickBurst() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as Element | null;
      if (!target?.closest("a, button, [role='button'], label, summary, .chips li")) return;
      const el = document.createElement("span");
      el.className = "click-burst";
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      for (let i = 0; i < 6; i++) {
        const spark = document.createElement("i");
        spark.style.setProperty("--a", `${i * 60 + 30}deg`);
        el.appendChild(spark);
      }
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 560);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}

/* ---------- Craft layer: motion and live data ---------- */

/** Splits a headline into masked words that rise in on load. Screen readers get the plain sentence. */
export function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w"><span style={{ "--i": start + i } as React.CSSProperties}>{word}</span></span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Pointer spotlight for every [data-spot] tile. One passive listener on the
 * document, rAF throttled, writes two CSS variables on the tile under the pointer.
 */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const tile = (e.target as Element | null)?.closest<HTMLElement>("[data-spot]");
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
      tile.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(frame);
    };
  }, []);
}

/** The hero illustration leans a few pixels toward the pointer. */
export function useHeroTilt(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", (((x - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--py", (((y - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/** A button that drifts toward the pointer while it is nearby. */
export function useMagnet(ref: React.RefObject<HTMLElement | null>, strength = 0.28) {
  useEffect(() => {
    const el = ref.current;
    const zone = el?.parentElement;
    if (!el || !zone || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const reach = r.width * 1.6;
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      el.style.setProperty("--tx", `${(dx * strength * pull).toFixed(1)}px`);
      el.style.setProperty("--ty", `${(dy * strength * pull).toFixed(1)}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      el.style.setProperty("--tx", "0px");
      el.style.setProperty("--ty", "0px");
    };
    zone.addEventListener("pointermove", onMove, { passive: true });
    zone.addEventListener("pointerleave", onLeave);
    return () => {
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, [ref, strength]);
}

/**
 * Counts a stat up from zero the first time it scrolls into view.
 * Keeps the final text as an invisible ghost so the width never changes,
 * and gives screen readers the final value only.
 */
export function Count({ value, duration = 1400 }: { value: string; duration?: number }) {
  const match = value.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement | null>(null);
  const [shown, setShown] = useState(match ? value.replace(match[2], match[2].replace(/\d/g, "0")) : value);

  useEffect(() => {
    const el = ref.current;
    if (!el || !match) return;
    const [, pre, num, post] = match;
    const target = parseFloat(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const grouped = num.includes(",");
    const fmt = (n: number) => {
      const fixed = n.toFixed(decimals);
      return grouped ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : fixed;
    };
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(2, -10 * p); // ease out expo
        setShown(`${pre}${fmt(p === 1 ? target : target * eased)}${post}`);
        if (p < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        io.disconnect();
        run();
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(raf);
    };
    // value is static per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!match) return <>{value}</>;
  return (
    <span className="count" ref={ref}>
      <span aria-hidden="true">{value}</span>
      <span aria-hidden="true">{shown}</span>
      <span className="visually-hidden">{value}</span>
    </span>
  );
}

type Vitals = { fcp?: number; lcp?: number; cls: number; ttfb?: number };

/**
 * Reads this page's own load timings in the visitor's browser (Paint Timing,
 * Largest Contentful Paint and Layout Shift APIs). Nothing is estimated: if a
 * browser does not expose a metric, it is simply not shown.
 */
export function useVitals() {
  const [v, setV] = useState<Vitals>({ cls: 0 });
  useEffect(() => {
    const observers: PerformanceObserver[] = [];
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const fcpEntry = performance.getEntriesByName("first-contentful-paint")[0];
    setV((s) => ({ ...s, ttfb: nav ? nav.responseStart : undefined, fcp: fcpEntry?.startTime ?? s.fcp }));
    const watch = (type: string, cb: (list: PerformanceObserverEntryList) => void) => {
      try {
        if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return;
        const po = new PerformanceObserver(cb);
        po.observe({ type, buffered: true });
        observers.push(po);
      } catch { /* metric not available in this browser */ }
    };
    watch("paint", (list) => {
      for (const e of list.getEntries()) if (e.name === "first-contentful-paint") setV((s) => ({ ...s, fcp: e.startTime }));
    });
    watch("largest-contentful-paint", (list) => {
      const last = list.getEntries().at(-1);
      if (last) setV((s) => ({ ...s, lcp: last.startTime }));
    });
    watch("layout-shift", (list) => {
      let add = 0;
      for (const e of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>) if (!e.hadRecentInput) add += e.value;
      if (add) setV((s) => ({ ...s, cls: s.cls + add }));
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);
  return v;
}

const secs = (ms: number) => `${(ms / 1000).toFixed(2)}s`;

/**
 * Hero tile that proves the speed claim with this page's own numbers.
 * Both versions (audited claim and live numbers) sit stacked in one grid cell,
 * so the tile's height is fixed from the first paint and nothing shifts when data lands.
 */
export function LiveVitalsNote() {
  const v = useVitals();
  const measured = v.lcp ?? v.fcp;
  // Only show live numbers inside Google's "good" bands; otherwise keep the audited claim
  const live = measured !== undefined && measured < 2500;
  const showCls = v.cls < 0.1;
  return (
    <div className="hero-note" data-spot>
      <div className="note-swap">
        <div className={live ? "is-off" : undefined} aria-hidden={live}>
          <span className="note-tag">Benchmarked</span>
          <strong>90+ Lighthouse, under 1s first paint</strong>
          <span className="note-text">Audited on PageSpeed Insights for speed, accessibility &amp; SEO before handoff.</span>
        </div>
        <div className={live ? undefined : "is-off"} aria-hidden={!live}>
          <span className="note-tag">Measured in your browser</span>
          <strong className="vitals-head">This page loaded in <em>{secs(measured ?? 0)}</em></strong>
          <span className="vitals">
            <span>First paint <b>{secs(v.fcp ?? 0)}</b></span>
            <span>Largest paint <b>{secs(v.lcp ?? measured ?? 0)}</b></span>
            {showCls && <span>Layout shift <b>{v.cls.toFixed(3)}</b></span>}
          </span>
        </div>
      </div>
    </div>
  );
}
