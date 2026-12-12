import {
  BrowserIcon,
  ChatsCircleIcon,
  CheckIcon,
  ClockIcon,
  CloudArrowUpIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ShieldCheckIcon,
  type Icon,
} from "@phosphor-icons/react";
import { Arrow, Crumbs } from "./components";
import { CAPABILITIES, ENGAGEMENTS, PROCESS, SERVICE_FAQ } from "./services-data";

const INCLUDED: Array<{ icon: Icon; title: string; text: string }> = [
  { icon: BrowserIcon, title: "Live staging from week one", text: "Watch real progress on a private link, not in a slide deck." },
  { icon: ChatsCircleIcon, title: "A direct line to the builders", text: "You talk to the engineers building your product. No account managers in between." },
  { icon: ShieldCheckIcon, title: "Secure by design", text: "Access control, safe data handling and hardened deployments from the first commit." },
  { icon: MagnifyingGlassIcon, title: "SEO from the first line", text: "Semantic structure, structured data and clean indexing, built in rather than bolted on." },
  { icon: CloudArrowUpIcon, title: "Automated backups", text: "Daily backups, so a bad day never turns into a lost business." },
  { icon: KeyIcon, title: "Everything is yours", text: "Repository, documentation, credentials and intellectual property, handed over at launch." },
];

export function ServicesPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const link = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <div className="subpage shell services-page">
      <Crumbs current="Services" onNavigate={onNavigate} />

      <header className="svc-hero">
        <div className="svc-hero-copy">
          <h1>Websites, web apps and the systems <em>behind them.</em></h1>
          <p className="lead">
            One senior team designs, builds, secures and ships it all, for industrial businesses and companies starting on day one.
          </p>
          <div className="actions">
            <a className="pill-button dark-pill" href="/start" onClick={link("/start")}>
              Start a project <Arrow diagonal />
            </a>
            <a className="pill-button outline-pill" href="/start?mode=meeting" onClick={link("/start?mode=meeting")}>
              Book a call <Arrow diagonal />
            </a>
          </div>
        </div>
        <figure className="svc-art">
          <img
            src="/images/illustrations/anqarion-deploy-system-900.webp"
            srcSet="/images/illustrations/anqarion-deploy-system-900.webp 900w, /images/illustrations/anqarion-deploy-system.webp 1772w"
            sizes="(max-width: 900px) 92vw, 44vw"
            alt="Servers surrounded by friendly characters and a code symbol"
            width={1772}
            height={624}
            fetchPriority="high"
          />
        </figure>
      </header>

      <section className="svc-caps" aria-labelledby="svc-caps-title">
        <div className="svc-caps-head">
          <h2 id="svc-caps-title">What we build</h2>
          <p>Five disciplines under one roof, so the design, the code and the server it runs on are made to fit each other.</p>
        </div>
        <ul className="cap-list">
          {CAPABILITIES.map((c) => (
            <li key={c.id} id={c.id}>
              <h3>{c.title}</h3>
              <div>
                <p>{c.desc}</p>
                <ul className="chips">
                  {c.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="svc-models" aria-labelledby="svc-models-title">
        <h2 id="svc-models-title">Three ways to work with us</h2>
        <p className="svc-sub">Every project is quoted individually after a short brief. These are the shapes most builds take.</p>
        <div className="model-grid">
          {ENGAGEMENTS.map((m, i) => (
            <article key={m.id} id={m.id} className={`model${i === 1 ? " is-featured" : ""}`} {...(i === 1 ? { "data-dark-surface": "" } : {})}>
              <h3>{m.title}</h3>
              <p className="model-time">
                <ClockIcon size={18} aria-hidden="true" />
                <strong>{m.timeline}</strong>
                <span>{m.scope}</span>
              </p>
              <p className="model-for">{m.bestFor}</p>
              <ul className="model-points">
                {m.includes.map((pt) => (
                  <li key={pt}>
                    <CheckIcon size={16} weight="bold" aria-hidden="true" />
                    {pt}
                  </li>
                ))}
              </ul>
              <a className="text-link" href="/start" onClick={link("/start")}>
                Scope this build <Arrow diagonal />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="svc-included" data-dark-surface aria-labelledby="svc-included-title">
        <h2 id="svc-included-title">In every build, whatever the size.</h2>
        <ul className="inc-grid">
          {INCLUDED.map(({ icon: Glyph, title, text }) => (
            <li key={title}>
              <Glyph size={28} weight="duotone" aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="svc-process" aria-labelledby="svc-process-title">
        <h2 id="svc-process-title">How a project runs</h2>
        <ol className="svc-steps">
          {PROCESS.map((s, i) => (
            <li key={s.title}>
              <span className="step-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <p className="step-when">{s.when}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="svc-faq" aria-labelledby="svc-faq-title">
        <h2 id="svc-faq-title">Questions, answered</h2>
        <div className="faq-list">
          {SERVICE_FAQ.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <PlusIcon size={20} aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="faq-more">
          Payments, refunds and ownership are set out in full on the{" "}
          <a href="/legal#terms" onClick={link("/legal#terms")}>legal page</a>.
        </p>
      </section>
    </div>
  );
}
