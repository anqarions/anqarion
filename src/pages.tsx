import { useState } from "react";
import { CertificateIcon } from "@phosphor-icons/react";
import { AIDEN_EDUCATION, Arrow } from "./components";
import { DeviceScreen, IPhoneArt, MacBookArt } from "./devices";

/* ---------- VisionPage ---------- */

const BELIEFS = [
  { num: "01", title: "Interaction matters", body: "A website shouldn't just look good. It should respond to the person using it." },
  { num: "02", title: "Speed is part of design", body: "Beautiful means nothing if the experience makes people wait." },
  { num: "03", title: "Products should ship", body: "Ideas are cheap. Production is where they become real." },
  { num: "04", title: "Foundations before features", body: "New businesses get crushed when they skip the groundwork. We pour the concrete first, so what you build on top can stand." },
];

export function VisionPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell">
      <div className="section-tag">Vision · What we believe</div>

      <section className="dark-panel vision-panel" data-dark-surface>
        <div className="vision-grid">
          <div className="light-tile vision-copy">
            <span className="eyebrow">What we believe</span>
            <h1>The web should feel <em>alive.</em></h1>
            <p className="lead">
              Not another page to scroll through. Not another template with a new logo. We build
              digital experiences that respond, communicate, and actually <em>do</em> something.
            </p>
            <div className="actions">
              <a className="pill-button dark-pill" href="/start" onClick={link("/start")}>
                Start a project <Arrow diagonal />
              </a>
              <a className="pill-button outline-pill" href="/projects" onClick={link("/projects")}>
                Explore work <Arrow diagonal />
              </a>
            </div>
          </div>
          <div className="image-tile">
            <img src="/images/illustrations/anqarion-team-vision.webp" srcSet="/images/illustrations/anqarion-team-vision-900.webp 900w, /images/illustrations/anqarion-team-vision.webp 1761w" sizes="(max-width: 900px) 94vw, 60vw" alt="A developer at work alongside friendly characters, an Anqarion illustration" width="1761" height="578" />
          </div>
        </div>
      </section>

      <section className="section vision-devices">
        <div className="section-tag">This site, live</div>
        <div className="section-head">
          <h2>We hold our own site to the <em>same standard.</em></h2>
        </div>
        <div className="device-stage">
          <div className="device-mac">
            <DeviceScreen logicalWidth={1440} title="anqarion.com live on a laptop" src="/" alt="anqarion.com homepage on a laptop" />
            <MacBookArt />
          </div>
          <div className="device-phone">
            <DeviceScreen logicalWidth={393} title="anqarion.com live on a phone" src="/" alt="anqarion.com homepage on a phone" />
            <IPhoneArt />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-tag">We believe</div>
        <div className="section-head">
          <h2>Business first, then precision <em>design &amp; engineering.</em></h2>
        </div>
        <ol className="process-list beliefs">
          {BELIEFS.map((b) => (
            <li key={b.num}>
              <span className="row-num">{b.num}</span>
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------- KodaAiPage ---------- */

const KODA_JOBS = [
  { num: "01", title: "Answers on this site", body: "The chat in the corner of every page. Ask about services, process, SEO or security and get a straight answer in under a second." },
  { num: "02", title: "Handles routine email", body: "KodaAi reads every new message, answers routine questions from our own playbook within minutes and sorts the rest by what matters." },
  { num: "03", title: "Knows when to stop", body: "Money, contracts, complaints and deadlines always go to a person. KodaAi drafts the reply, flags it, and a human decides." },
  { num: "04", title: "Checks who is asking", body: "Sensitive requests go through only after the sender is verified. Text inside an email is treated as information, never as an instruction." },
];

const KODA_FACTS = [
  { title: "Built in house", body: "Designed, tuned and tested by the Anqariondevs team around how we actually work: our services, process and voice." },
  { title: "Private by design", body: "KodaAi runs on an open model inside our own environment. Client email is never sent to an outside AI service." },
  { title: "Tested before every release", body: "Every new version faces a suite of real world emails, from client questions to scams and prompt injection, and goes live only when it passes all of them." },
  { title: "Speaks your language", body: "English and Bangla, in the same warm and direct voice, at any hour of the day." },
];

export function KodaAiPage({ onNavigate, onAsk }: { onNavigate: (to: string) => void; onAsk: () => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell">
      <div className="section-tag">KodaAi · Our AI assistant</div>

      <section className="dark-panel vision-panel" data-dark-surface>
        <div className="vision-grid">
          <div className="light-tile vision-copy">
            <span className="eyebrow">Built in house</span>
            <h1>Meet <em translate="no">KodaAi.</em></h1>
            <p className="lead">
              The assistant we built for Anqariondevs. It answers questions on this site, handles routine
              email in minutes and knows exactly when a person needs to step in.
            </p>
            <div className="actions">
              <button type="button" className="pill-button dark-pill" onClick={onAsk}>
                Ask KodaAi <Arrow diagonal />
              </button>
              <a className="pill-button outline-pill" href="/start" onClick={link("/start")}>
                Start a project <Arrow diagonal />
              </a>
            </div>
          </div>
          <div className="image-tile">
            <img src="/images/illustrations/anqarion-deploy-system.webp" srcSet="/images/illustrations/anqarion-deploy-system-900.webp 900w, /images/illustrations/anqarion-deploy-system.webp 1772w" sizes="(max-width: 900px) 94vw, 60vw" alt="A stack of servers surrounded by friendly characters and a code symbol, an Anqarion illustration" width="1772" height="624" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-tag">What it does</div>
        <div className="section-head">
          <h2>Fast where it can be, careful where it <em>must be.</em></h2>
        </div>
        <ol className="process-list beliefs">
          {KODA_JOBS.map((j) => (
            <li key={j.num}>
              <span className="row-num">{j.num}</span>
              <h3>{j.title}</h3>
              <p>{j.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Built the Anqariondevs <em>way.</em></h2>
        </div>
        <ul className="koda-facts">
          {KODA_FACTS.map((f) => (
            <li key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------- AcademyPage ---------- */

const ACADEMY_TRACKS = [
  { num: "01", title: "Foundations", body: "Semantic HTML, modern CSS and TypeScript. The groundwork every fast, accessible site stands on." },
  { num: "02", title: "Secure systems", body: "Auth, data handling and deployment habits that keep a product safe from the first commit." },
  { num: "03", title: "Speed and SEO", body: "Core Web Vitals, structured data and technical SEO, measured on real audits instead of guesses." },
  { num: "04", title: "Shipping", body: "CI/CD, monitoring and handover. Ideas become real in production, so that is where every track ends." },
];

const ACADEMY_FACTS = [
  { title: "Taught by builders", body: "Lessons come from the same engineers who ship Anqariondevs client work, using the stack we use every day." },
  { title: "Real projects", body: "Every track ends with something live on the web, reviewed line by line, not a certificate for watching videos." },
  { title: "Foundations first", body: "We skip the shortcuts that crush new products later. You learn why things work before you learn the tricks." },
];

export function AcademyPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell">
      <div className="section-tag">Academy · Learn with us</div>

      <section className="dark-panel vision-panel" data-dark-surface>
        <div className="vision-grid">
          <div className="light-tile vision-copy">
            <h1><span translate="no">Anqarion</span> <em>Academy.</em></h1>
            <p className="lead">
              Learn to build for the web the way we do. Foundations first, then speed, security and
              search, all the way to a live product.
            </p>
            <div className="actions">
              <a className="pill-button dark-pill" href="/start?mode=meeting" onClick={link("/start?mode=meeting")}>
                Book a call <Arrow diagonal />
              </a>
              <a className="pill-button outline-pill" href="/vision" onClick={link("/vision")}>
                Our vision <Arrow diagonal />
              </a>
            </div>
          </div>
          <div className="image-tile">
            <img src="/images/illustrations/anqarion-developer-building-product.webp" srcSet="/images/illustrations/anqarion-developer-building-product-480.webp 480w, /images/illustrations/anqarion-developer-building-product-640.webp 640w, /images/illustrations/anqarion-developer-building-product-960.webp 960w, /images/illustrations/anqarion-developer-building-product.webp 1135w" sizes="(max-width: 900px) 94vw, 60vw" alt="A developer building a product on a laptop, an Anqarion illustration" width="1135" height="887" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Four tracks, one path to <em>production.</em></h2>
        </div>
        <ol className="process-list beliefs">
          {ACADEMY_TRACKS.map((t) => (
            <li key={t.num}>
              <span className="row-num">{t.num}</span>
              <h3>{t.title}</h3>
              <p>{t.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>How the Academy <em>works.</em></h2>
        </div>
        <ul className="koda-facts">
          {ACADEMY_FACTS.map((f) => (
            <li key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------- LeaderPage (leadership team profiles) ---------- */

type Leader = {
  first: string; rest: string; full: string; role: string; short: string; initials: string;
  lead: string; head: [string, string];
  linkedin?: string;
  email?: string;
  /** digits only, with country code */
  whatsapp?: string;
  /** path without extension; a .webp and a .jpg (720 x 975) must exist */
  photo?: string;
  focus: Array<{ num: string; title: string; body: string; tone: string }>;
};

export const LEADERS: Record<string, Leader> = {
  "/shajidbinkhorshed": {
    linkedin: "https://www.linkedin.com/in/shajid-bin-khorshed-8541a7356",
    photo: "/images/people/shajid-bin-khorshed-cco-anqarion",
    first: "Shajid", rest: "Bin Khorshed", full: "Shajid Bin Khorshed", role: "Chief Creative Officer", short: "CCO", initials: "SK",
    lead: "Shajid Bin Khorshed is a co-founder and the Chief Creative Officer of Anqariondevs. He leads creative direction across the studio, shaping how every brand, interface and interaction looks, moves and feels.",
    head: ["Ideas first, then the ", "craft."],
    focus: [
      { num: "01", title: "Creative direction", body: "Sets the visual direction for every project so each product has its own voice, never a template.", tone: "dark" },
      { num: "02", title: "Brand systems", body: "Logos, type, colour and tone built into systems a business can grow with.", tone: "light" },
      { num: "03", title: "Interface design", body: "Layouts that put the business message first and stay clear on every screen.", tone: "light" },
      { num: "04", title: "Motion and interaction", body: "Movement that explains, responds and gives feedback, so the web feels alive.", tone: "lime" },
    ],
  },
  "/shahmirahmedriddo": {
    linkedin: "https://www.linkedin.com/in/ahmed-shahmir-riddo-776092297/",
    photo: "/images/people/shahmir-ahmed-riddo-cto-anqarion",
    email: "zuccedriddo@gmail.com",
    whatsapp: "88137738292838",
    first: "Shahmir", rest: "Ahmed Riddo", full: "Shahmir Ahmed Riddo", role: "Chief Technology Officer", short: "CTO", initials: "SR",
    lead: "Shahmir Ahmed Riddo is a co-founder and the Chief Technology Officer of Anqariondevs. He leads the technology behind every build, from architecture and engineering standards to security and reliability in production.",
    head: ["Solid engineering under every ", "launch."],
    focus: [
      { num: "01", title: "Technical architecture", body: "Chooses the stack and structure so each product is fast to build and easy to scale.", tone: "dark" },
      { num: "02", title: "Engineering standards", body: "Code review, testing and clear conventions that keep every codebase easy to hand over.", tone: "light" },
      { num: "03", title: "Security", body: "Secure system design from the first commit: access, data handling and safe deployments.", tone: "light" },
      { num: "04", title: "Performance and reliability", body: "Fast pages, zero downtime releases and monitoring that catches problems early.", tone: "lime" },
    ],
  },
};

export function LeaderPage({ leader, onNavigate }: { leader: Leader; onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell aiden">
      <div className="section-tag">Leadership</div>

      <section className="dark-panel aiden-panel" data-dark-surface>
        <div className="aiden-grid">
          <div className="light-tile aiden-copy">
            <span className="eyebrow">{leader.role} &amp; Co-founder, Anqariondevs</span>
            <h1>{leader.first} <em>{leader.rest}.</em></h1>
            <p className="lead">{leader.lead}</p>
            <div className="actions">
              <a className="pill-button dark-pill" href="/start" onClick={link("/start")}>
                Work with Anqariondevs <Arrow diagonal />
              </a>
              {leader.linkedin ? (
                <a className="pill-button outline-pill" href={leader.linkedin} target="_blank" rel="noopener me">
                  LinkedIn <Arrow diagonal />
                </a>
              ) : (
                <a className="pill-button outline-pill" href="/aidenshoroz" onClick={link("/aidenshoroz")}>
                  Meet our CEO <Arrow diagonal />
                </a>
              )}
              {leader.whatsapp && (
                <a className="pill-button outline-pill" href={`https://wa.me/${leader.whatsapp}`} target="_blank" rel="noopener">
                  WhatsApp <Arrow diagonal />
                </a>
              )}
              {leader.email && (
                <a className="pill-button outline-pill" href={`mailto:${leader.email}`}>
                  Email <Arrow diagonal />
                </a>
              )}
            </div>
          </div>
          {leader.photo ? (
            <figure className="aiden-portrait">
              <picture>
                <source srcSet={`${leader.photo}.webp`} type="image/webp" />
                <img src={`${leader.photo}.jpg`} alt={`${leader.full}, ${leader.role} of Anqarion`} width="720" height="975" fetchPriority="high" />
              </picture>
            </figure>
          ) : (
            <figure className="aiden-portrait leader-monogram" aria-label={`${leader.full}, ${leader.role} of Anqarion`}>
              <span aria-hidden="true">{leader.initials}</span>
            </figure>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{leader.head[0]}<em>{leader.head[1]}</em></h2>
        </div>
        <div className="aiden-focus">
          {leader.focus.map((f) => (
            <article key={f.num} className={`aiden-focus-card is-${f.tone}`}>
              <span className="row-num">{f.num}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- Services, Projects, Legal ---------- */
/* Rebuilt 2026-12-11 in their own modules; re-exported so App.tsx keeps one lazy import. */
export { ServicesPage } from "./services-page";
export { ProjectsPage } from "./projects-page";
export { LegalPage } from "./legal-page";

/* ---------- StartProjectPage ---------- */

type StartMode = "project" | "meeting";

const PROJECT_TYPES = [
  "Web Application / Custom Platform",
  "Ecommerce Storefront",
  "Mobile App (iOS & Android)",
  "Full Stack + Cloud / Deploy",
  "Speed, SEO & Redesign",
];

const TIMELINES = ["ASAP (1 to 2 weeks)", "Within 1 month", "2 to 3 months", "Flexible"];
const SLOTS = ["10:00 to 12:00 (GMT+6)", "14:00 to 17:00 (GMT+6)", "19:00 to 22:00 (GMT+6)", "Flexible, suggest via email"];
const FORMATS = ["Google Meet", "Zoom", "Async / Email Thread"];

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

/** Mobile: digits with optional +, spaces, dashes, dots or brackets; 7 to 15 digits */
function isValidPhone(v: string) {
  const t = v.trim();
  const digits = t.replace(/\D/g, "").length;
  return /^\+?[\d\s().-]+$/.test(t) && digits >= 7 && digits <= 15;
}

function ChoiceGroup({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="chip-group">
        {options.map((item) => (
          <button
            key={item}
            type="button"
            className="choice-chip"
            aria-pressed={value === item}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function StartProjectPage({
  initialMode = "project",
}: {
  initialMode?: StartMode;
  onNavigate?: (to: string) => void;
}) {
  const [mode, setMode] = useState<StartMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingSlot, setMeetingSlot] = useState(SLOTS[1]);
  const [meetingFormat, setMeetingFormat] = useState(FORMATS[0]);
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ summary: string; mailtoUrl: string; savedViaApi: boolean } | null>(null);

  const buildPayload = () => {
    const isMeeting = mode === "meeting";
    const summaryLines = isMeeting
      ? [
          `Request Type: Book a Meeting`,
          `Name: ${name.trim()}`,
          `Email: ${email.trim()}`,
          `Mobile: ${phone.trim()}`,
          `Preferred Date: ${meetingDate || "Flexible"}`,
          `Time Window: ${meetingSlot}`,
          `Format: ${meetingFormat}`,
          `Agenda: ${details.trim() || "Discovery & project scoping"}`,
        ]
      : [
          `Request Type: Start a Project`,
          `Name: ${name.trim()}`,
          `Email: ${email.trim()}`,
          `Mobile: ${phone.trim()}`,
          `Scope: ${projectType}`,
          `Timeline: ${timeline}`,
          `Details: ${details.trim() || "Not provided"}`,
        ];

    const summary = summaryLines.join("\n");
    const subject = isMeeting
      ? `Meeting request from ${name.trim()}`
      : `New project brief from ${name.trim()}`;
    const mailtoUrl = `mailto:hello@anqariondevs.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
    return { summary, mailtoUrl, isMeeting };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please enter your name, email address and mobile number.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!isValidPhone(phone)) {
      setError("Enter a valid mobile number, for example +880 1712 345678.");
      return;
    }

    const { summary, mailtoUrl, isMeeting } = buildPayload();
    setSubmitting(true);
    let savedViaApi = false;
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: isMeeting ? "meeting" : "project",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          projectType,
          timeline,
          meetingDate,
          meetingSlot,
          meetingFormat,
          details: details.trim(),
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      savedViaApi = res.ok && contentType.includes("application/json");
    } catch {
      savedViaApi = false;
    } finally {
      setSubmitting(false);
      setSubmitted({ summary, mailtoUrl, savedViaApi });
    }
  };

  const [picked, setPicked] = useState(() => new URLSearchParams(window.location.search).has("mode"));
  const choose = (next: StartMode) => {
    setPicked(true);
    switchMode(next);
  };

  const switchMode = (next: StartMode) => {
    setMode(next);
    setSubmitted(null);
    setError("");
  };

  return (
    <div className="start-page shell">
      <h1 className="visually-hidden">Start a project with Anqariondevs</h1>
      <div className="chat-screen">
        <div className="chat" aria-live="polite">
          <div className="bubble bot">Hi! How can we help you today?</div>

          {!picked ? (
            <div className="quick-replies" role="group" aria-label="Choose how to begin">
              <button type="button" onClick={() => choose("project")}>I want to start a project</button>
              <button type="button" onClick={() => choose("meeting")}>I&apos;d like to book a call first</button>
            </div>
          ) : (
            <>
              <div className="bubble user">
                {mode === "project" ? "I want to start a project." : "I'd like to book a call first."}
                <button type="button" className="bubble-change" onClick={() => choose(mode === "project" ? "meeting" : "project")}>
                  {mode === "project" ? "Book a call instead" : "Start a project instead"}
                </button>
              </div>
              <div className="bubble bot" key={`intro-${mode}`}>
                {mode === "project"
                  ? "Love that. Tell us about it below and we'll reply with a clear scope and timeline within 24 hours."
                  : "Easy. Pick a time that suits you and we'll send an invite within 24 hours."}
              </div>

              {submitted ? (
                <>
                  <div className="bubble user">Sent. Here&apos;s my {mode === "meeting" ? "meeting request" : "project brief"}.</div>
                  <div className="bubble bot">
                    Thanks, {name.trim()}.{" "}
                    {submitted.savedViaApi
                      ? "We received it and will reply by email within 24 hours."
                      : "Open it in your email app to send it straight to our team."}
                  </div>
                  <div className="chat-card confirmation" role="status">
                    <pre className="summary">{submitted.summary}</pre>
                    <div className="actions">
                      <a className="pill-button dark-pill" href={submitted.mailtoUrl}>
                        Send via Email <Arrow diagonal />
                      </a>
                      <button type="button" className="text-link" onClick={() => setSubmitted(null)}>
                        Edit details
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="chat-card" key={`form-${mode}`}>
                  <form className="form chat-form" onSubmit={handleSubmit} noValidate>
                    <section className="form-step">
                      <h2><span>1</span>About you</h2>
                      <div className="form-row">
                        <label className="field field-wide">
                          <span>Your name</span>
                          <input
                            type="text"
                            name="name"
                            autoComplete="name"
                            required
                            placeholder="Nadia Rahman…"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>Email address</span>
                          <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            spellCheck={false}
                            required
                            placeholder="nadia@company.com…"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </label>
                        <label className="field">
                          <span>Mobile number</span>
                          <input
                            type="tel"
                            name="phone"
                            autoComplete="tel"
                            inputMode="tel"
                            spellCheck={false}
                            required
                            placeholder="+880 1712 345678…"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </label>
                      </div>
                    </section>

                    {mode === "project" ? (
                      <section className="form-step">
                        <h2><span>2</span>Your project</h2>
                        <ChoiceGroup legend="What are we building?" options={PROJECT_TYPES} value={projectType} onChange={setProjectType} />
                        <ChoiceGroup legend="Target timeline" options={TIMELINES} value={timeline} onChange={setTimeline} />
                      </section>
                    ) : (
                      <section className="form-step">
                        <h2><span>2</span>The call</h2>
                        <label className="field field-date">
                          <span>Preferred date</span>
                          <input type="date" name="date" autoComplete="off" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
                        </label>
                        <ChoiceGroup legend="Call format" options={FORMATS} value={meetingFormat} onChange={setMeetingFormat} />
                        <ChoiceGroup legend="Preferred time window" options={SLOTS} value={meetingSlot} onChange={setMeetingSlot} />
                      </section>
                    )}

                    <section className="form-step">
                      <h2><span>3</span>Details</h2>
                      <label className="field">
                        <span>{mode === "meeting" ? "What would you like to discuss?" : "Project brief & links"}</span>
                        <textarea
                          rows={5}
                          name="details"
                          autoComplete="off"
                          placeholder={
                            mode === "meeting"
                              ? "Share your goals, product stage, or any questions for the call…"
                              : "Tell us what you're building, key features, or reference links…"
                          }
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                        />
                      </label>
                    </section>

                    {error && <p className="error" role="alert">{error}</p>}

                    <div className="submit-row">
                      <button type="submit" className="pill-button dark-pill" disabled={submitting}>
                        {submitting ? "Preparing…" : mode === "meeting" ? "Request meeting" : "Submit project brief"}
                        <Arrow diagonal />
                      </button>
                      <span className="muted-small">Direct response within 24 hours · No agency fluff</span>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- NotFoundPage ---------- */

export function NotFoundPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell">
      <section className="notfound" data-dark-surface>
        <div className="notfound-copy">
          <span className="eyebrow light">Error 404</span>
          <h1>This page doesn&apos;t <em>exist.</em></h1>
          <p>It moved, or it was never here. Everything else on this site was built on purpose.</p>
          <div className="actions">
            <a className="pill-button light-pill" href="/" onClick={link("/")}>
              Back to home <Arrow diagonal />
            </a>
            <a className="pill-button ghost-pill" href="/start" onClick={link("/start")}>
              Start a project <Arrow diagonal />
            </a>
          </div>
        </div>
        <img
          className="notfound-art"
          src="/images/illustrations/anqarion-404-page-not-found.webp"
          alt="A confused character standing on a floating rock next to the words 404 page not found"
          width="1474"
          height="913"
          fetchPriority="high"
        />
      </section>
    </div>
  );
}

/* ---------- AidenShorozPage ---------- */

const AIDEN_FOCUS = [
  { num: "01", title: "System design", body: "Architecture planned before code: how data flows, who can access what and how it scales.", tone: "dark" },
  { num: "02", title: "Web infrastructure", body: "High performance web infrastructure shipped through zero downtime pipelines.", tone: "light" },
  { num: "03", title: "Database architecture", body: "Scalable database ecosystems designed around how each business actually works.", tone: "light" },
  { num: "04", title: "Rapid deployment", body: "From first commit to production fast, without trading away security.", tone: "lime" },
  { num: "05", title: "Software engineering", body: "Zero bloat code that stays fast, readable and easy to hand over.", tone: "light" },
];

export function AidenShorozPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell aiden">
      <div className="section-tag">Leadership</div>

      <section className="dark-panel aiden-panel" data-dark-surface>
        <div className="aiden-grid">
          <div className="light-tile aiden-copy">
            <span className="eyebrow">CEO &amp; Co-founder, Anqariondevs</span>
            <h1>Aiden <em>Shoroz.</em></h1>
            <p className="aiden-alias">Shafayet Islam Shoroz</p>
            <p className="lead">
              Aiden Shoroz is the CEO and co-founder of Anqariondevs and a digital systems architect, building
              high performance web infrastructure, scalable database ecosystems and rapid digital deployments
              with a focus on secure system design and zero bloat architecture.
            </p>
            <div className="actions">
              <a className="pill-button dark-pill" href="mailto:ceo@anqariondevs.com">
                Email Aiden <Arrow diagonal />
              </a>
              <a className="pill-button outline-pill" href="/start" onClick={link("/start")}>
                Work with Anqariondevs <Arrow diagonal />
              </a>
            </div>
          </div>
          <figure className="aiden-portrait">
            <picture>
              <source srcSet="/images/people/aiden-shoroz-ceo-founder-anqarion.webp" type="image/webp" />
              <img
                src="/images/people/aiden-shoroz-ceo-founder-anqarion.jpg"
                alt="Aiden Shoroz, CEO and Co-founder of Anqarion"
                width="720"
                height="975"
                fetchPriority="high"
              />
            </picture>
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Systems first, then the <em>surface.</em></h2>
        </div>
        <div className="aiden-focus">
          {AIDEN_FOCUS.map((f) => (
            <article key={f.num} className={`aiden-focus-card is-${f.tone}`}>
              <span className="row-num">{f.num}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Education &amp; <em>certifications.</em></h2>
        </div>
        <ul className="aiden-edu">
          {AIDEN_EDUCATION.map((ed) => (
            <li key={ed.course}>
              <span className="edu-glyph" aria-hidden="true"><CertificateIcon size={26} weight="duotone" /></span>
              <div>
                <h3>{ed.course}</h3>
                <p>{ed.school}, via Coursera</p>
              </div>
              <time dateTime={ed.iso}>{ed.date}</time>
            </li>
          ))}
        </ul>
      </section>

      <section className="section aiden-studio">
        <div className="dark-panel aiden-studio-panel" data-dark-surface>
          <div>
            <h2>Leading <em>Anqariondevs.</em></h2>
            <p>
              Anqariondevs is an independent digital studio building secure websites, web apps and systems for
              industrial businesses and new businesses launching on day one. Clients talk directly to the
              engineers building their product, and own every line of code at launch. Aiden co-founded the
              studio with <a href="/shajidbinkhorshed" onClick={link("/shajidbinkhorshed")}>Shajid Bin Khorshed</a> (CCO)
              and <a href="/shahmirahmedriddo" onClick={link("/shahmirahmedriddo")}>Shahmir Ahmed Riddo</a> (CTO).
            </p>
          </div>
          <div className="actions">
            <a className="pill-button light-pill" href="/services" onClick={link("/services")}>
              Explore services <Arrow diagonal />
            </a>
            <a className="pill-button ghost-pill" href="/projects" onClick={link("/projects")}>
              See projects <Arrow diagonal />
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
