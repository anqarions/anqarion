import { useEffect, useState } from "react";
import { LinkSimpleIcon, PrinterIcon } from "@phosphor-icons/react";
import { Crumbs } from "./components";

/*
 * Legal hub: terms, refunds, privacy, storage, ownership, credits and contact in one document.
 * Written for a Bangladeshi studio: Contract Act 1872, ICT Act 2006, Personal Data Protection Act 2026,
 * VAT and Supplementary Duty Act 2012, Income Tax Act 2023, Copyright Act 2023, Arbitration Act 2001.
 * House rule: no dash characters in visible copy.
 */

const UPDATED = { iso: "2026-12-11", label: "11 December 2026" };
const EMAIL = "hello@anqariondevs.com";

function Mail() {
  return <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;
}

type Clause = { lead?: string; body: React.ReactNode };
type Group = { id?: string; title: string; clauses: Clause[] };
type Section = { id: string; short: string; title: string; summary: string; groups: Group[] };

const BRIEF: Array<{ title: string; text: string; href: string }> = [
  { title: "You own what you pay for", text: "Once a project is paid in full, the copyright in your custom code, design and content is yours.", href: "#copyright" },
  { title: "50% to start, two days to cancel", text: "Cancel within two days of confirming a project and the whole advance comes back.", href: "#refunds" },
  { title: "We never sell your data", text: "No ads, no analytics and no tracking cookies on anqarion.com.", href: "#privacy" },
  { title: "Your project stays private", text: "Code, credentials and business details stay inside the team.", href: "#terms-confidentiality" },
  { title: "Bangladeshi law applies", text: "Disputes are settled in Bangladesh, after an honest attempt to fix them together.", href: "#terms-disputes" },
  { title: "Copyright problems get fixed", text: "Tell us if anything uses your work without permission and we act on it.", href: "#copyright-report" },
];

const SECTIONS: Section[] = [
  {
    id: "terms",
    short: "Terms of service",
    title: "Terms of service",
    summary: "The agreement between you and Anqarion when we quote, build and hand over a project, and when you use this website.",
    groups: [
      {
        title: "Who we are",
        clauses: [
          { body: "Anqarion, also known as Anqariondevs, is an independent digital studio based in Bangladesh. We design and build websites, web apps, mobile apps and the systems behind them. “We” means Anqarion; “you” means the person or business using this site or hiring us." },
          { body: "These terms apply to every quote, proposal and project, together with the written quote for that project. If a quote you have signed says something different, the quote wins for that project." },
          { lead: "Agreeing electronically.", body: "Confirming a quote by email, WhatsApp or a signed document, or paying the advance, means you accept these terms. Electronic records are recognised under the Information and Communication Technology Act 2006, and our agreement is governed by the Contract Act 1872." },
        ],
      },
      {
        title: "Quotes, scope and changes",
        clauses: [
          { body: "Every project is quoted individually after a brief or a call. The quote sets out the scope, deliverables, timeline and payment milestones, and stays valid for 30 days unless it says otherwise." },
          { body: "Work outside the agreed scope, such as turning a marketing site into a full web application, gets its own written quote before we start it." },
          { body: "Domains, hosting, paid third party APIs, paid plugins and optional SEO packages are billed separately unless your quote includes them." },
        ],
      },
      {
        id: "terms-payments",
        title: "Payments and taxes",
        clauses: [
          { lead: "50% advance.", body: "Half of the agreed budget is due before development starts. The balance is due at launch, or at the milestones in your quote." },
          { body: "Pay by bank transfer or another method named on your invoice. Payments from outside Bangladesh come through banking channels, as the Foreign Exchange Regulation Act 1947 and Bangladesh Bank rules require." },
          { body: "Prices exclude VAT and other government charges unless the quote says otherwise. If the VAT and Supplementary Duty Act 2012 or the Income Tax Act 2023 requires you to deduct VAT or tax at source, send us the certificate or challan so that amount counts as paid." },
          { body: "If an invoice is overdue, we may pause work, staging access and handover until it is settled. Nothing is handed over before the project is paid in full." },
        ],
      },
      {
        title: "Your part",
        clauses: [
          { body: "Send content, brand assets, logins and feedback on time. Delays on your side move the timeline by the same amount." },
          { lead: "Your material.", body: "You confirm that you own, or have permission to use, everything you send us: text, photos, logos, fonts, music and data. If someone claims your material infringes their rights, that claim is yours to resolve, and you cover any cost it causes us." },
          { body: "Register domains, hosting and paid services in your own name whenever possible, so you always stay in control of them." },
        ],
      },
      {
        title: "Delivery and handover",
        clauses: [
          { body: "A planning session takes place two days before kickoff. From week one you get live staging links, so you can inspect real progress instead of slides." },
          { body: "Work counts as accepted when you approve it in writing or put it live." },
          { lead: "Project closure.", body: "Once the project is deployed and paid in full, we deliver every admin credential, API key and repository access." },
          { body: "Unless we agree on white label work, we may add a small studio credit to the site footer." },
        ],
      },
      {
        id: "terms-confidentiality",
        title: "Confidentiality",
        clauses: [
          { body: "Your code, credentials, plans and anything you mark as confidential stay inside the team and are used only to deliver your project. This continues after the project ends." },
          { body: "We disclose confidential information only when Bangladeshi law, a court or a lawful authority requires it." },
        ],
      },
      {
        title: "Security, results and liability",
        clauses: [
          { body: "We design every system to resist breaches and recover quickly. No honest studio can promise a site will never be attacked, so we do not." },
          { body: "We do not promise specific rankings, traffic or sales. Speed and SEO scores are measured at handover; later content, hosting or third party changes can move them." },
          { body: "As far as the law allows, our total liability for any claim about a project is limited to the fees you paid for it, and we are not liable for indirect losses such as lost profit or lost data. Nothing here limits rights you have under the Consumer Rights Protection Act 2009 or any other law that cannot be excluded." },
        ],
      },
      {
        title: "Delays beyond anyone’s control",
        clauses: [
          { body: "Neither side is responsible for delays caused by events outside reasonable control, such as floods, cyclones, power or internet shutdowns, hartals, unrest or government orders. We tell you quickly and agree a new timeline." },
        ],
      },
      {
        title: "Ending a project",
        clauses: [
          { body: "Either side may end a project if the other seriously breaks these terms and does not put it right within 14 days of written notice." },
          { body: "If a project ends early, you pay for the work completed up to that date, as the refund rules below explain, and we hand over the work you have paid for." },
        ],
      },
      {
        id: "terms-disputes",
        title: "Law and disputes",
        clauses: [
          { body: "These terms are governed by the laws of Bangladesh." },
          { body: "If a dispute comes up, we first try to settle it in good faith within 30 days of written notice. If that fails, both sides may agree to arbitration under the Arbitration Act 2001; otherwise the competent courts of Bangladesh have exclusive jurisdiction. Either side may still ask a court for urgent relief." },
          { body: "If you are a consumer outside Bangladesh, the mandatory consumer protections of your own country still apply." },
        ],
      },
      {
        title: "Changes and language",
        clauses: [
          { body: "We may update these terms. The date at the top shows the current version, and a project you have already confirmed stays under the terms that applied when you confirmed it." },
          { body: "These terms are written in English. If we provide a translation, the English version governs." },
        ],
      },
    ],
  },
  {
    id: "refunds",
    short: "Refunds and cancellation",
    title: "Refunds and cancellation",
    summary: "How cancelling works, what can be refunded and how a refund reaches you.",
    groups: [
      {
        title: "Cancelling a project",
        clauses: [
          { lead: "Full refund window.", body: "Cancel within two days of officially confirming the project and we refund the whole advance." },
          { lead: "After two days.", body: "The advance becomes nonrefundable, and completed work up to the cancellation date is billed at the rates in your quote." },
          { body: "Money already paid to third parties for your project, such as domains, hosting or licences, cannot be refunded once purchased, because those providers do not refund us." },
        ],
      },
      {
        title: "Asking for a refund",
        clauses: [
          { body: <>Email <Mail /> from the address you used for the project, with the project name and your payment reference.</> },
          { body: "We confirm the decision in writing and send approved refunds within 10 working days, through the channel you paid with. Banks and mobile financial services can take a few more days to show it." },
        ],
      },
      {
        title: "Fixing what is wrong",
        clauses: [
          { body: "Point out anything that does not match the agreed scope while the project is on staging. We fix it before launch at no extra cost." },
        ],
      },
    ],
  },
  {
    id: "privacy",
    short: "Privacy policy",
    title: "Privacy policy",
    summary: "What we collect on anqarion.com and in client projects, why we collect it, who processes it and your rights under the Personal Data Protection Act 2026.",
    groups: [
      {
        title: "Who is responsible",
        clauses: [
          { body: <>Anqarion is the data fiduciary for personal data collected on anqarion.com, as defined in Bangladesh’s Personal Data Protection Act 2026. Contact <Mail /> about anything to do with your data.</> },
        ],
      },
      {
        title: "What this website collects",
        clauses: [
          { lead: "Project and meeting requests.", body: "When you use the start a project form, we receive your name, your email, your mobile number if you add it, the project type and timeline or meeting slot you choose, and the details you write." },
          { lead: "Chat.", body: "The assistant on this site runs inside your browser. Your conversation is saved only in your own browser storage so it is still there when you return. It is never sent to us or to any AI service." },
          { lead: "Server logs.", body: "Our hosting provider records technical data such as IP address, browser type and the pages requested, to keep the site secure and online." },
          { lead: "No tracking.", body: "We use no analytics, advertising or tracking cookies, and we never buy, sell or rent personal data." },
        ],
      },
      {
        title: "Why we use it",
        clauses: [
          { body: "To answer your request, prepare a quote, deliver and invoice your project, keep the records the law requires and protect this site from abuse. We never use your details for marketing unless you ask us to." },
        ],
      },
      {
        title: "Who processes it",
        clauses: [
          { body: "Vercel hosts this website and its server logs. Brevo sends the emails that confirm your request. Messages then reach our team by email and, if you choose, WhatsApp. Each provider handles data under its own privacy policy." },
          { body: "Some of these providers store data outside Bangladesh. We use them only for the purposes above and keep transfers within the rules of the Personal Data Protection Act 2026." },
          { body: "We share personal data with authorities only when Bangladeshi law requires it." },
        ],
      },
      {
        title: "How long we keep it",
        clauses: [
          { body: "Requests that never become projects are deleted once we no longer need them to follow up, and no later than two years after our last contact." },
          { body: "Contracts, invoices and payment records are kept for as long as Bangladeshi tax and accounting law requires." },
        ],
      },
      {
        id: "privacy-rights",
        title: "Your rights",
        clauses: [
          { body: <>You can ask to see, correct or delete your personal data, withdraw your consent, or ask us to stop using it. Email <Mail /> and we reply within 30 days.</> },
          { body: "If you are not satisfied with our answer, you can complain to the authority set up under the Personal Data Protection Act 2026." },
        ],
      },
      {
        title: "Data in client projects",
        clauses: [
          { body: "When we build or maintain your product, we handle its users’ data only on your instructions and only to deliver the work. You stay the data fiduciary for your own users." },
          { body: "Source code, credentials and project assets live in private repositories with strict access control. At handover, administrative access and ownership move to you and we retire our working copies, keeping only the records the law requires." },
          { body: "We add no tracking or marketing cookies to client platforms unless the approved scope asks for them." },
          { body: "If we learn of a breach that affects your project data, we tell you without undue delay and help you respond." },
        ],
      },
      {
        title: "Security and children",
        clauses: [
          { body: "Data is protected with access control and encrypted connections. No system is perfectly secure, so tell us at once if you suspect a problem." },
          { body: "This site is not meant for children under 18, and we do not knowingly collect their data." },
        ],
      },
    ],
  },
  {
    id: "cookies",
    short: "Cookies and storage",
    title: "Cookies and storage",
    summary: "anqarion.com sets no tracking cookies, so there is nothing to accept. This is everything it stores in your browser.",
    groups: [
      {
        title: "What is stored",
        clauses: [
          { body: "No advertising, analytics or tracking cookies, and no cookie banner, because there is nothing to consent to." },
          { body: "Two small items stay in your own browser: your chat history in local storage, and a note in session storage so the chat invitation appears only once per visit." },
          { body: "Clear both at any time with the clear chat button in the assistant, or from your browser settings." },
        ],
      },
    ],
  },
  {
    id: "copyright",
    short: "Ownership and copyright",
    title: "Ownership and copyright",
    summary: "Who owns what, how we treat third party material and how to report a copyright problem.",
    groups: [
      {
        title: "What you own",
        clauses: [
          { lead: "Full ownership.", body: "When your project is paid in full, we assign to you the copyright and every other right in the custom code, designs and content we create for it, together with the private repository, documentation and all credentials." },
          { body: "Until then the work remains ours, and staging versions may be used only to review it." },
        ],
      },
      {
        title: "What stays with us or with others",
        clauses: [
          { body: "General tools, snippets and methods we use across projects stay ours. You receive a permanent, free licence to use them as part of your project." },
          { body: "Open source software in your project keeps its own licence, such as MIT or Apache 2.0, and your repository lists it." },
          { body: "Paid fonts, stock media, plugins and themes are licensed in your name or under licences that cover your use. We never use pirated or nulled assets." },
          { body: "Unless your project is white label or under a confidentiality agreement, we may show the finished work in our portfolio, with any third party content removed." },
        ],
      },
      {
        title: "This website",
        clauses: [
          { body: "The text, layout, code, logos and screenshots on anqarion.com belong to Anqarion or to the clients whose work we show, and may not be copied without written permission." },
          { body: "Product names we mention, such as React, Vercel or Brevo, belong to their owners. Naming a tool describes what we use; it does not mean its owner endorses us. We do not display third party logos." },
        ],
      },
      {
        id: "copyright-report",
        title: "Report a copyright problem",
        clauses: [
          { body: <>If you believe something on anqarion.com, or on a site we built, uses your work without permission, email <Mail /> with the work you own, the exact link where it appears, proof that you own it, your contact details and a statement that your notice is accurate.</> },
          { body: "We review every notice, remove or replace material that infringes and reply in writing. If the material sits on a client’s site, we pass your notice to the client and help them act on it. These matters fall under Bangladesh’s Copyright Act 2023 and Trademarks Act 2009." },
        ],
      },
    ],
  },
  {
    id: "credits",
    short: "Licences and credits",
    title: "Licences and credits",
    summary: "The open source software and typeface this site is built with.",
    groups: [
      {
        title: "Software and type",
        clauses: [
          { lead: "Type.", body: "Open Sans, under the SIL Open Font License 1.1." },
          { lead: "Software.", body: "React, Vite and Tailwind CSS under the MIT License, TypeScript under the Apache License 2.0 and Phosphor Icons under the MIT License. Copyright stays with their authors." },
        ],
      },
    ],
  },
  {
    id: "contact",
    short: "Contact",
    title: "Contact",
    summary: "Questions, requests and formal notices.",
    groups: [
      {
        title: "Reach us",
        clauses: [
          { body: <>Email <Mail /> about these terms, data requests, refunds and copyright notices. We usually reply within one business day.</> },
          { lead: "Security reports.", body: <>Found a security issue? Email <Mail /> with Security in the subject line, and give us a fair chance to fix it before you disclose it publicly.</> },
          { body: "Anqarion is based in Bangladesh and works with clients worldwide." },
        ],
      },
    ],
  },
];

export function LegalPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const [active, setActive] = useState(SECTIONS[0].id);

  // Contents rail follows the section in the upper reading band
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-18% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="subpage shell legal-page">
      <Crumbs current="Legal" onNavigate={onNavigate} />

      <header className="legal-head">
        <h1>Terms, privacy and refunds</h1>
        <p className="lead">
          Clear rules with zero fine print traps: everything we agree to when you visit anqarion.com or hire Anqarion, under the laws of Bangladesh.
        </p>
        <div className="legal-meta">
          <dl>
            <div><dt>Effective</dt><dd><time dateTime={UPDATED.iso}>{UPDATED.label}</time></dd></div>
            <div><dt>Last updated</dt><dd><time dateTime={UPDATED.iso}>{UPDATED.label}</time></dd></div>
            <div><dt>Governing law</dt><dd>Bangladesh</dd></div>
          </dl>
          <button type="button" className="pill-button outline-pill legal-print" onClick={() => window.print()}>
            <PrinterIcon size={18} aria-hidden="true" />
            Print or save as PDF
          </button>
        </div>
      </header>

      <section className="legal-brief" aria-labelledby="legal-brief-title">
        <h2 id="legal-brief-title">The short version</h2>
        <ul>
          {BRIEF.map((b) => (
            <li key={b.href}>
              <a href={b.href}>
                <strong>{b.title}</strong>
                <span>{b.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="legal-layout">
        <nav className="legal-toc" aria-label="Legal sections">
          <p>Contents</p>
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
              <span>{i + 1}</span>
              {s.short}
            </a>
          ))}
        </nav>

        <div className="legal-doc">
          {SECTIONS.map((s, i) => {
            let n = 0;
            return (
              <section key={s.id} id={s.id} className="legal-section" aria-labelledby={`${s.id}-title`}>
                <h2 id={`${s.id}-title`}>
                  <span className="sec-num">{i + 1}</span>
                  {s.title}
                  <a className="legal-anchor" href={`#${s.id}`} aria-label={`Link to ${s.title}`}>
                    <LinkSimpleIcon size={18} aria-hidden="true" />
                  </a>
                </h2>
                <p className="legal-summary">{s.summary}</p>
                {s.groups.map((g) => (
                  <div className="legal-group" key={g.title} id={g.id}>
                    <h3>{g.title}</h3>
                    {g.clauses.map((c) => {
                      n += 1;
                      return (
                        <p className="legal-clause" key={n}>
                          <span className="clause-num">{i + 1}.{n}</span>
                          <span>
                            {c.lead && <strong>{c.lead} </strong>}
                            {c.body}
                          </span>
                        </p>
                      );
                    })}
                  </div>
                ))}
              </section>
            );
          })}

          <p className="legal-end">
            Questions about any of this?{" "}
            <a href="/start" onClick={(e) => { e.preventDefault(); onNavigate("/start"); }}>Start a project</a>
            {" "}or email <Mail />.
          </p>
        </div>
      </div>
    </div>
  );
}
