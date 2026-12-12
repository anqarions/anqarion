/**
 * POST /api/lead
 * Project brief or meeting request from /start.
 * Sends two transactional emails through Brevo:
 *   1. an official confirmation to the client
 *   2. a notification to the team (Reply-To set to the client)
 *
 * Abuse guards: nobody has verified the client address, so the client copy shows validated
 * fields only (allowlisted choices, a letters only name) and never echoes free text.
 * Limits (LIMITS below) are shared by every instance through Vercel Runtime Cache.
 *
 * Env (Vercel project settings, never VITE_ prefixed):
 *   BREVO_API_KEY       required
 *   BREVO_SENDER_EMAIL  default mahirachowdhury@anqariondevs.com (must be a verified Brevo sender)
 *   BREVO_SENDER_NAME   default "Mahira Chowdhury, Anqariondevs"
 *   LEAD_TEAM_EMAILS    comma separated, default shafayets631@gmail.com,zuccedriddo@gmail.com (chairman),ceo@anqariondevs.com
 *   LEAD_REPLY_TO       where client replies go, default = sender
 */

import { createHash } from "node:crypto";
import { getCache, ipAddress } from "@vercel/functions";

type Lead = {
  mode: "project" | "meeting";
  name: string;
  email: string;
  phone?: string;
  projectType?: string;
  timeline?: string;
  meetingDate?: string;
  meetingSlot?: string;
  meetingFormat?: string;
  details?: string;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "");

/** Single-line fields: no line breaks or tabs (keeps subjects and headers clean) */
const line = (v: unknown, max = 200) => clean(v, max).replace(/\s+/g, " ");

const ASSET_BASE = (process.env.EMAIL_ASSET_BASE || "https://anqarion.com").replace(/\/$/, "");
/** Bump when email images change: images are cached for a year (vercel.json) and by mail proxies */
const ASSET_V = "4";

/** "2026-12-03" -> "Thu 3 Dec 2026"; anything else passes through */
function prettyDate(v?: string) {
  const m = v?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return v || "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return isNaN(+d) ? v! : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** + optional, 7 to 15 digits, common separators */
const PHONE_RE = /^(?=(?:\D*\d){7,15}\D*$)\+?[\d\s().-]+$/;

/** Digits for tel:/wa.me. Bangladeshi local 01XXXXXXXXX becomes 8801XXXXXXXXX */
function intlDigits(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("00")) d = d.slice(2);
  else if (/^01\d{9}$/.test(d)) d = "88" + d;
  return d;
}

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/** Choices offered on /start (keep in sync with src/pages.tsx). Anything else is dropped. */
const PROJECT_TYPES = ["Web Application / Custom Platform", "Ecommerce Storefront", "Mobile App (iOS & Android)", "Full Stack + Cloud / Deploy", "Speed, SEO & Redesign"];
const TIMELINES = ["ASAP (1 to 2 weeks)", "Within 1 month", "2 to 3 months", "Flexible"];
const SLOTS = ["10:00 to 12:00 (GMT+6)", "14:00 to 17:00 (GMT+6)", "19:00 to 22:00 (GMT+6)", "Flexible, suggest via email"];
const FORMATS = ["Google Meet", "Zoom", "Async / Email Thread"];
const oneOf = (v: unknown, options: string[]) => {
  const s = line(v, 80);
  return options.includes(s) ? s : "";
};

/** Largest accepted request body (details are capped at 4,000 characters anyway) */
const MAX_BODY = 32 * 1024;

/** Abuse limits, counted in fixed windows. 60 a day keeps Brevo under 300 emails (team + client). */
const LIMITS = {
  ip: { max: 5, sec: 10 * 60 }, // requests per visitor IP
  inbox: { max: 3, sec: 24 * 3600 }, // client confirmations per inbox
  hour: { max: 20, sec: 3600 }, // accepted requests, whole site
  day: { max: 60, sec: 24 * 3600 },
};

const localHits = new Map<string, { n: number; exp: number }>();

/**
 * Count one hit for `key` in the current window and return the window's total.
 * Totals live in Vercel Runtime Cache: shared by every instance, kept across cold starts.
 * This instance's own count still applies, so a cache outage never switches the limit off.
 */
async function bump(key: string, sec: number) {
  const now = Date.now();
  const slot = Math.floor(now / (sec * 1000));
  const id = createHash("sha256").update(`${key}|${sec}|${slot}`).digest("base64url").slice(0, 32);
  if (localHits.size > 5000) for (const [k, v] of localHits) if (v.exp <= now) localHits.delete(k);
  const prev = localHits.get(id);
  const mine = prev && prev.exp > now ? prev.n + 1 : 1;
  localHits.set(id, { n: mine, exp: (slot + 1) * sec * 1000 });
  try {
    const cache = getCache({ namespace: "lead-limit" });
    const shared = (Number(await cache.get(id)) || 0) + 1;
    await cache.set(id, shared, { ttl: sec, name: "lead-limit" });
    return Math.max(mine, shared);
  } catch (err) {
    console.error("lead: limit cache unavailable", err);
    return mine;
  }
}

/** One inbox, one key: +tags (and dots for Gmail) do not buy a fresh allowance */
function inboxKey(email: string) {
  const at = email.lastIndexOf("@");
  const domain = email.slice(at + 1);
  let user = email.slice(0, at).split("+")[0];
  if (domain === "gmail.com" || domain === "googlemail.com") user = user.replace(/\./g, "");
  return `${user}@${domain}`;
}

function parse(body: Record<string, unknown>): Lead | string {
  const name = line(body.name, 100);
  const email = line(body.email ?? body.contact, 160).toLowerCase();
  if (!name) return "Name is required.";
  if (!EMAIL_RE.test(email)) return "A valid email is required.";
  const phone = line(body.phone, 30);
  if (phone && !PHONE_RE.test(phone)) return "A valid mobile number is required.";
  const mode = body.mode === "meeting" ? "meeting" : "project";
  const date = line(body.meetingDate, 10);
  return {
    mode,
    name,
    email,
    phone,
    projectType: oneOf(body.projectType, PROJECT_TYPES),
    timeline: oneOf(body.timeline, TIMELINES),
    meetingDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    meetingSlot: oneOf(body.meetingSlot, SLOTS),
    meetingFormat: oneOf(body.meetingFormat, FORMATS),
    details: clean(body.details, 4000),
  };
}

function rows(lead: Lead): Array<[string, string]> {
  return lead.mode === "meeting"
    ? [
        ["Request", "Book a call"],
        ["Name", lead.name],
        ["Email", lead.email],
        ["Mobile", lead.phone || "Not provided"],
        ["Preferred date", prettyDate(lead.meetingDate) || "Flexible"],
        ["Time window", lead.meetingSlot || "Flexible"],
        ["Format", lead.meetingFormat || "Not specified"],
        ["Agenda", lead.details || "Discovery and project scoping"],
      ]
    : [
        ["Request", "Start a project"],
        ["Name", lead.name],
        ["Email", lead.email],
        ["Mobile", lead.phone || "Not provided"],
        ["Scope", lead.projectType || "Not specified"],
        ["Timeline", lead.timeline || "Not specified"],
        ["Details", lead.details || "Not provided"],
      ];
}

/**
 * The client copy goes to an address nobody has verified, so it must not carry a stranger's
 * text: names keep letters, spaces, apostrophes and hyphens only (no links, digits or other
 * punctuation) and free text is never echoed. The team copy keeps everything.
 */
function safeName(v: string) {
  return v.normalize("NFKC").replace(/[^\p{L}\p{M}\s'’-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim();
}
const firstName = (lead: Lead) => safeName(lead.name).split(" ")[0].slice(0, 20);
const safePhone = (v?: string) => (v || "").replace(/[^\d+]+/g, " ").trim();

function clientRows(lead: Lead): Array<[string, string]> {
  const name = safeName(lead.name) || "Not provided";
  const phone = safePhone(lead.phone) || "Not provided";
  const received = lead.details ? "Received by our team" : "";
  return lead.mode === "meeting"
    ? [
        ["Name", name],
        ["Email", lead.email],
        ["Mobile", phone],
        ["Preferred date", prettyDate(lead.meetingDate) || "Flexible"],
        ["Time window", lead.meetingSlot || "Flexible"],
        ["Format", lead.meetingFormat || "Not specified"],
        ["Agenda", received || "Discovery and project scoping"],
      ]
    : [
        ["Name", name],
        ["Email", lead.email],
        ["Mobile", phone],
        ["Scope", lead.projectType || "Not specified"],
        ["Timeline", lead.timeline || "Not specified"],
        ["Details", received || "Not provided"],
      ];
}

type Sender = { email: string; name: string };

const FONT = "'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Shared <head>: charset, viewport, light-only scheme, mobile gutters */
function head(title: string) {
  return `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root{color-scheme:light only;}
    @media (max-width:620px){
      .shell{padding:12px 8px !important;}
      .pad{padding-left:22px !important;padding-right:22px !important;}
      .fact{display:block !important;width:auto !important;border-left:0 !important;}
      .btn-cell{display:inline-block !important;padding-bottom:8px !important;}
      .foot{padding-left:34px !important;padding-right:34px !important;}
      .k{display:block !important;width:auto !important;padding-bottom:0 !important;}
      .v{display:block !important;padding-top:2px !important;}
      h1{font-size:23px !important;}
    }
    @keyframes nn-up{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:none;}}
    .fx{animation:nn-up .7s cubic-bezier(.16,1,.3,1) both;}
    .d1{animation-delay:1.25s;}.d2{animation-delay:1.4s;}.d3{animation-delay:1.55s;}
    .btn:hover{background:#232323 !important;}
  </style></head>`;
}

/** Hidden inbox preview text */
const preheader = (t: string) =>
  `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(t)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>`;

/**
 * Client confirmation shell: dark panel, phone header image peeking over a white card.
 * Header PNGs (1200px, shown at 600) live in public/images/email/ and already include
 * the panel's top corners and the card's top edge, so the join is pixel exact.
 */
function confirmLayout(o: { header: string; headerAlt: string; preview: string; title: string; intro: string; body: string }) {
  return `<!doctype html><html lang="en">${head(esc(o.headerAlt))}<body style="margin:0;padding:0;background:#f3f3f1;font-family:${FONT};-webkit-text-size-adjust:100%;">
  ${preheader(o.preview)}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f3f1;"><tr><td align="center" class="shell" style="padding:32px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;"><tr>
    <td bgcolor="#090909" background="${ASSET_BASE}/images/email/confirm-bg.png?v=${ASSET_V}" style="background-color:#090909;background-image:url('${ASSET_BASE}/images/email/confirm-bg.png?v=${ASSET_V}');background-size:100% auto;background-position:center top;background-repeat:repeat-y;border-radius:28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="line-height:0;font-size:0;">
        <!--[if mso]><img src="${ASSET_BASE}/images/email/${o.header}.png?v=${ASSET_V}" width="600" height="250" alt="${esc(o.headerAlt)}" style="display:block;border:0;"><![endif]-->
        <!--[if !mso]><!--><img src="${ASSET_BASE}/images/email/${o.header}.gif?v=${ASSET_V}" width="600" height="250" alt="${esc(o.headerAlt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:28px 28px 0 0;color:#ffffff;font-size:16px;line-height:1.4;"><!--<![endif]-->
      </td></tr>
      <tr><td>
        <!-- Gutters as real columns (4% each, matching the card edge baked into the header).
             Percentage padding + width:100% overflows to the right in the Gmail iOS app. -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>
          <td width="4%" style="width:4%;font-size:0;line-height:0;">&nbsp;</td>
          <td width="92%" bgcolor="#ffffff" class="pad" style="width:92%;background:#ffffff;border-radius:0 0 20px 20px;padding:10px 36px 36px;">
            <h1 class="fx d1" style="margin:0 0 12px;text-wrap:balance;font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:#0a0a0a;">${o.title}</h1>
            <p class="fx d2" style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#5f5f5f;">${o.intro}</p>
            <div class="fx d3">${o.body}</div>
          </td>
          <td width="4%" style="width:4%;font-size:0;line-height:0;">&nbsp;</td>
        </tr></table>
      </td></tr>
      <tr><td class="foot" style="padding:26px 60px 30px;color:#a9a9a9;font-size:12px;line-height:1.7;">
        <strong translate="no" style="color:#ffffff;letter-spacing:.04em;">ANQARIONDEVS</strong><br>
        Build. Deploy. Engage.<br>
        <a href="https://anqarion.com" style="color:#ffffff;text-decoration:underline;">anqarion.com</a> &nbsp; <a href="mailto:contact@anqariondevs.com" style="color:#ffffff;text-decoration:underline;">contact@anqariondevs.com</a>
      </td></tr>
    </table>
    </td></tr></table>
  </td></tr></table></body></html>`;
}

/** Key/value summary on a soft tile, no per-row rules */
function summary(heading: string, data: Array<[string, string]>) {
  return `<h2 style="margin:0 0 10px;font-size:16px;line-height:1.4;font-weight:700;color:#0a0a0a;">${esc(heading)}</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f8f6;border-radius:20px;">
      <tr><td style="padding:12px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${data
        .map(
          ([k, v]) => `<tr>
          <td class="k" style="padding:8px 14px;width:96px;vertical-align:top;color:#5f5f5f;font-size:13px;line-height:1.5;">${esc(k)}</td>
          <td class="v" style="padding:8px 14px;vertical-align:top;color:#0a0a0a;font-size:14px;line-height:1.5;font-weight:600;white-space:pre-wrap;word-break:break-word;">${
            k === "Email" ? `<a href="mailto:${esc(v)}" style="color:#0a0a0a;text-decoration:none;">${esc(v)}</a>` : esc(v)
          }</td>
        </tr>`,
        )
        .join("")}
      </table></td></tr>
    </table>`;
}

function steps(items: Array<[string, string]>) {
  return `<h2 style="margin:30px 0 14px;font-size:16px;line-height:1.4;font-weight:700;color:#0a0a0a;">What happens next</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${items
      .map(
        ([title, body], i) => `<tr><td class="fx" style="padding:0 0 16px;animation-delay:${(1.75 + i * 0.15).toFixed(2)}s;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="30" style="width:30px;vertical-align:top;padding-top:1px;">
              <table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="30" height="30" style="width:30px;height:30px;border-radius:15px;background:#cfff64;color:#0a0a0a;font-size:13px;font-weight:700;text-align:center;vertical-align:middle;line-height:30px;mso-line-height-rule:exactly;">${i + 1}</td></tr></table>
            </td>
            <td style="padding-left:14px;font-size:14px;line-height:1.55;color:#5f5f5f;vertical-align:top;"><strong style="color:#0a0a0a;">${esc(title)}</strong><br>${esc(body)}</td>
          </tr></table>
        </td></tr>`,
      )
      .join("")}
    </table>`;
}

/** One pill CTA that opens a reply */
function replyButton(label: string, to: string, subject: string) {
  const href = `mailto:${to}?subject=${encodeURIComponent(`Re: ${subject}`)}`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 0;"><tr>
    <td class="btn" style="border-radius:999px;background:#0a0a0a;"><a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px;">${esc(label)}</a></td>
  </tr></table>`;
}

function signerName(sender: Sender) {
  return sender.name.split(",")[0].trim() || "The Anqariondevs team";
}

/** Company WhatsApp (same as the site assistant) */
const COMPANY_WA = { display: "+880 1982 607414", digits: "8801982607414" };

/**
 * Branded email signature (also exported standalone for Gmail).
 * Table-only markup so it survives paste into Gmail / Apple Mail / Outlook signature editors.
 */
type Signer = { name: string; email: string; title?: string; wa?: { display: string; digits: string } };

/** Team signatures (standalone files + client emails use the sender's) */
export const SIGNERS: Record<string, Signer> = {
  mahira: { name: "Mahira Chowdhury", email: "mahirachowdhury@anqariondevs.com" },
  ceo: { name: "Aiden Shoroz", title: "CEO and Co-founder", email: "ceo@anqariondevs.com", wa: { display: "+880 1352 569346", digits: "8801352569346" } },
  nishat: { name: "Nishat", email: "nishat@anqariondevs.com" }, // TODO confirm full name, title, email
  chairman: { name: "Chairman", title: "Chairman", email: "zuccedriddo@gmail.com" }, // TODO confirm full name
};

function signatureBlock(name: string, email: string, title?: string, wa = COMPANY_WA) {
  const link = (href: string, label: string) =>
    `<a href="${esc(href)}" style="color:#0a0a0a;text-decoration:none;font-weight:600;">${esc(label)}</a>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="font-family:${FONT};border-collapse:collapse;">
  <tr>
    <td style="vertical-align:top;padding:0 16px 0 0;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="64" height="64" style="width:64px;height:64px;border-radius:18px;background:#090909;text-align:center;vertical-align:middle;">
        <img src="${ASSET_BASE}/images/brand/anqarion-logo-96.png?v=${ASSET_V}" width="36" height="36" alt="Anqariondevs" style="display:inline-block;width:36px;height:36px;border:0;vertical-align:middle;">
      </td></tr></table>
    </td>
    <td style="vertical-align:top;padding:0 0 0 16px;border-left:3px solid #cfff64;">
      <div style="font-size:16px;line-height:1.3;font-weight:700;color:#0a0a0a;">${esc(name)}</div>
      <div style="font-size:13px;line-height:1.5;color:#5f5f5f;margin-top:2px;">${title ? `${esc(title)}, ` : ""}<span translate="no">Anqariondevs</span></div>
      <div style="font-size:13px;line-height:1.7;margin-top:8px;color:#5f5f5f;">
        ${link(`mailto:${email}`, email)}<br>
        ${link(`https://wa.me/${wa.digits}`, `WhatsApp ${wa.display}`)}<br>
        ${link("https://anqarion.com", "anqarion.com")}
      </div>
    </td>
  </tr>
</table>`;
}

function signatureHtml(sender: Sender) {
  return `<p style="margin:30px 0 0;font-size:14px;line-height:1.6;color:#0a0a0a;">Speak soon,<br><strong>${esc(signerName(sender))}</strong><br><span style="color:#5f5f5f;">Anqariondevs</span><br><a href="mailto:${esc(sender.email)}" style="color:#5f5f5f;">${esc(sender.email)}</a></p>`;
}

const signatureText = (sender: Sender) => `Speak soon,\n${signerName(sender)}\nAnqariondevs\n${sender.email}\nhttps://anqarion.com`;

function textVersion(title: string, intro: string, data: Array<[string, string]>, next: Array<[string, string]>, outro: string, sender: Sender) {
  return [
    title,
    "",
    intro,
    "",
    ...data.map(([k, v]) => `${k}: ${v}`),
    "",
    "What happens next",
    ...next.map(([t, b], i) => `${i + 1}. ${t}: ${b}`),
    "",
    outro,
    "",
    signatureText(sender),
  ].join("\n");
}

/** Client confirmation for "Book a call" requests */
function meetingConfirmation(lead: Lead, sender: Sender, replyTo: string) {
  const first = firstName(lead);
  const data = clientRows(lead);
  const format = lead.meetingFormat && !/async|email/i.test(lead.meetingFormat) ? `${lead.meetingFormat} link` : "meeting details";
  const next: Array<[string, string]> = [
    ["We confirm your time", `Within 24 hours we reply with an exact time from your preferred window and the ${format}.`],
    ["You bring the basics", "Your current website if you have one, a few sites you admire and the main goal you want to reach. That is all we need."],
    ["You leave with a plan", "You speak directly with the engineers who would build your project, and leave with clear next steps whether we work together or not."],
  ];
  const subject = first ? `Your call request is in, ${first}` : "Your call request is in";
  const title = first ? `Thanks, ${first}. Let’s find a time.` : "Thanks. Let’s find a time.";
  const intro = "Your call request just reached our team. Here is what you asked for, so you have it on record.";
  const outro = "Need a different time, or want to add context before we talk? Reply to this email.";
  const html = confirmLayout({
    header: "confirm-meeting",
    headerAlt: "Call requested",
    preview: `We confirm an exact time within 24 hours. Here is your request.`,
    title: esc(title),
    intro,
    body: `${summary("Your request", data)}
      ${steps(next)}
      <p style="margin:4px 0 16px;font-size:14px;line-height:1.6;color:#5f5f5f;">${esc(outro)}</p>
      ${replyButton("Change the time", replyTo, subject)}
      ${signatureHtml(sender)}`,
  });
  return { subject, html, text: textVersion(title, intro, data, next, outro, sender) };
}

/** Client confirmation for "Start a project" briefs */
function projectConfirmation(lead: Lead, sender: Sender, replyTo: string) {
  const first = firstName(lead);
  const data = clientRows(lead);
  const next: Array<[string, string]> = [
    ["We study your brief", "We read every brief ourselves: your goals, scope and anything you linked."],
    ["You get a clear plan and quote", "Within 24 hours an engineer replies with questions or a proposal with timeline and price. No hidden fees."],
    ["We get building", "Once you approve, we hold a planning session and you get a live staging link in week one, so you watch real progress."],
  ];
  const subject = first ? `Your project brief is in, ${first}` : "Your project brief is in";
  const title = first ? `Thanks, ${first}. Your brief is in good hands.` : "Thanks. Your brief is in good hands.";
  const intro = "We have everything you sent and our team is already on it. Here is a summary for your records.";
  const outro = "Want to speed things up? Reply with your logo, any brand files, or a few websites you like. Every detail helps us plan better.";
  const html = confirmLayout({
    header: "confirm-project",
    headerAlt: "Brief received",
    preview: "An engineer replies within 24 hours with questions or a quote. Here is your brief.",
    title: esc(title),
    intro,
    body: `${summary("Your brief", data)}
      ${steps(next)}
      <p style="margin:4px 0 16px;font-size:14px;line-height:1.6;color:#5f5f5f;">${esc(outro)}</p>
      ${replyButton("Send brand files", replyTo, subject)}
      ${signatureHtml(sender)}`,
  });
  return { subject, html, text: textVersion(title, intro, data, next, outro, sender) };
}

function clientEmail(lead: Lead, sender: Sender, replyTo: string) {
  return lead.mode === "meeting" ? meetingConfirmation(lead, sender, replyTo) : projectConfirmation(lead, sender, replyTo);
}

/**
 * Team notification: compact, professional lead summary.
 * Slim dark header bar, name + one-line summary, two key facts, the client's message,
 * contact details with one-tap WhatsApp / Call / Email, one-line footer.
 */
function teamEmail(lead: Lead) {
  const isMeeting = lead.mode === "meeting";
  const accent = isMeeting ? "#a8a2df" : "#cfff64";
  const first = lead.name.split(/\s+/)[0];
  const d = lead.phone ? intlDigits(lead.phone) : "";
  const when = new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  });

  const subject = isMeeting
    ? `New call request: ${lead.name} (${lead.meetingFormat || "format TBC"})`
    : `New project brief: ${lead.name} · ${lead.projectType || "scope TBC"}`;
  const tag = isMeeting ? "Call request" : "Project brief";
  const summaryLine = isMeeting
    ? `Requested a ${lead.meetingFormat || "call"}`
    : lead.projectType || "Scope not specified";
  const facts: Array<[string, string]> = isMeeting
    ? [["Preferred date", prettyDate(lead.meetingDate) || "Flexible"], ["Time window", lead.meetingSlot || "Flexible"]]
    : [["Timeline", lead.timeline || "Not specified"], ["Mobile", lead.phone || "Not provided"]];
  const words = lead.details || (isMeeting ? "No agenda added." : "No extra details provided.");
  const initials = lead.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
  const bg = `${ASSET_BASE}/images/email/confirm-bg.png?v=${ASSET_V}`;

  const label = (t: string) => `<div style="font-size:12px;line-height:1.4;color:#6b6b6b;">${esc(t)}</div>`;
  const fact = ([k, v]: [string, string], i: number) =>
    `<td class="fact" width="50%" style="padding:12px 16px;vertical-align:top;${i ? "border-left:1px solid #ececea;" : ""}">
      ${label(k)}<div style="margin-top:2px;font-size:15px;line-height:1.4;font-weight:700;color:#0a0a0a;">${esc(v)}</div>
    </td>`;
  const contact = (k: string, v: string, href?: string) =>
    `<tr><td class="k" style="padding:5px 0;width:84px;vertical-align:top;color:#6b6b6b;font-size:13px;line-height:1.5;">${esc(k)}</td>
      <td class="v" style="padding:5px 0;vertical-align:top;font-size:14px;line-height:1.5;font-weight:600;word-break:break-word;">${
        href ? `<a href="${esc(href)}" style="color:#0a0a0a;text-decoration:none;">${esc(v)}</a>` : `<span style="color:#0a0a0a;">${esc(v)}</span>`
      }</td></tr>`;
  // Icons: Tabler Icons (MIT), rasterised to PNG because mail clients drop SVG
  const btn = (href: string, text: string, primary: boolean, icon: "whatsapp" | "phone" | "mail") =>
    `<td class="btn-cell" style="padding:0 8px 0 0;">
      <a href="${esc(href)}" style="display:inline-block;padding:10px 16px 10px 14px;border-radius:999px;font-size:14px;font-weight:700;line-height:18px;text-decoration:none;white-space:nowrap;${
        primary ? "background:#0a0a0a;color:#ffffff;border:1px solid #0a0a0a;" : "background:#ffffff;color:#0a0a0a;border:1px solid #d4d4d0;"
      }"><img src="${ASSET_BASE}/images/email/ic-${icon}-${primary ? "w" : "k"}.png?v=${ASSET_V}" width="18" height="18" alt="" style="display:inline-block;width:18px;height:18px;border:0;vertical-align:-4px;margin-right:8px;">${esc(text)}</a></td>`;
  const waText = encodeURIComponent(`Hi ${first}, this is Anqariondevs. Thanks for reaching out.`);
  const mailSubject = encodeURIComponent(isMeeting ? "Your call with Anqariondevs" : "Your project brief");

  const html = `<!doctype html><html lang="en">${head(esc(tag))}<body style="margin:0;padding:0;background:#f3f3f1;font-family:${FONT};-webkit-text-size-adjust:100%;">
  ${preheader(`${lead.name}: ${summaryLine}. ${facts.map(([k, v]) => `${k} ${v}`).join(", ")}.`)}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f3f1;"><tr><td align="center" class="shell" style="padding:28px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e6e6e2;border-radius:20px;border-collapse:separate;">
      <tr><td bgcolor="#090909" background="${bg}" style="background-color:#090909;background-image:url('${bg}');background-size:100% auto;background-position:center top;border-radius:19px 19px 0 0;padding:16px 24px;" class="pad">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="vertical-align:middle;"><img src="${ASSET_BASE}/images/brand/anqarion-logo-64.png?v=${ASSET_V}" width="20" height="20" alt="" style="vertical-align:middle;border:0;"><span translate="no" style="margin-left:8px;vertical-align:middle;color:#ffffff;font-size:12px;font-weight:700;letter-spacing:.08em;">ANQARIONDEVS</span></td>
          <td align="right" style="vertical-align:middle;"><span style="display:inline-block;padding:5px 11px;border-radius:999px;background:${accent};color:#0a0a0a;font-size:12px;font-weight:700;line-height:1.2;">${esc(tag)}</span></td>
        </tr></table>
      </td></tr>
      <tr><td class="pad fx d1" style="padding:24px 24px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td width="40" height="40" style="width:40px;height:40px;border-radius:20px;background:#f3f3f1;border:1px solid #e6e6e2;color:#0a0a0a;font-size:14px;font-weight:700;text-align:center;vertical-align:middle;line-height:40px;">${esc(initials)}</td>
          <td style="padding-left:12px;vertical-align:middle;">
            <h1 style="margin:0;font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:#0a0a0a;">${esc(lead.name)}</h1>
            <div style="font-size:14px;line-height:1.4;color:#5f5f5f;">${esc(summaryLine)}</div>
          </td>
        </tr></table>
      </td></tr>
      <tr><td class="pad fx d2" style="padding:18px 24px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ececea;border-radius:14px;border-collapse:separate;"><tr>${facts.map(fact).join("")}</tr></table>
      </td></tr>
      <tr><td class="pad fx d3" style="padding:18px 24px 0;">
        ${label(isMeeting ? "Agenda" : "Message")}
        <p style="margin:6px 0 0;padding:2px 0 2px 14px;border-left:3px solid ${accent};font-size:14px;line-height:1.6;color:#0a0a0a;white-space:pre-wrap;word-break:break-word;">${esc(words)}</p>
      </td></tr>
      <tr><td class="pad fx d3" style="padding:18px 24px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${contact("Email", lead.email, `mailto:${lead.email}`)}
          ${contact("Mobile", lead.phone || "Not provided", d ? `tel:+${d}` : undefined)}
        </table>
      </td></tr>
      <tr><td class="pad fx d3" style="padding:16px 24px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          ${d ? btn(`https://wa.me/${d}?text=${waText}`, "Chat on WhatsApp", true, "whatsapp") + btn(`tel:+${d}`, "Call", false, "phone") : ""}
          ${btn(`mailto:${lead.email}?subject=${mailSubject}`, "Email", !d, "mail")}
        </tr></table>
      </td></tr>
      <tr><td class="pad" style="padding:14px 24px;border-top:1px solid #ececea;color:#8a8a86;font-size:12px;line-height:1.5;">
        ${esc(when)} (GMT+6)&nbsp;&nbsp;anqarion.com/start&nbsp;&nbsp;Reply to answer ${esc(first)} directly
      </td></tr>
    </table>
  </td></tr></table></body></html>`;

  const text = [
    `${tag}: ${lead.name}`,
    `Reply to this email to answer ${first} directly.`,
    d ? `WhatsApp: https://wa.me/${d}\nCall: tel:+${d}` : "",
    "",
    ...rows(lead).map(([k, v]) => `${k}: ${v}`),
    `Submitted: ${when} (GMT+6)`,
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
  return { subject, html, text };
}

/** Standalone signature page for pasting into a mail client */
export function signaturePage(who: keyof typeof SIGNERS = "mahira") {
  const p = SIGNERS[who];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(p.name)} signature</title></head><body style="margin:40px;background:#ffffff;">${signatureBlock(p.name, p.email, p.title, p.wa)}</body></html>`;
}

async function send(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

export async function POST(request: Request) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return json(500, { ok: false, error: "Email service is not configured." });

  // x-real-ip is set by Vercel's edge, so a client cannot choose its own bucket
  const ip = ipAddress(request) || "unknown";
  if ((await bump(`ip:${ip}`, LIMITS.ip.sec)) > LIMITS.ip.max) return json(429, { ok: false, error: "Too many requests. Please try again later." });

  if (Number(request.headers.get("content-length")) > MAX_BODY) return json(413, { ok: false, error: "Request too large." });
  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, { ok: false, error: "Request too large." });
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "Invalid request." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { ok: false, error: "Invalid request." });
  if (clean(body.website)) return json(200, { ok: true }); // honeypot: silently accept bots

  const lead = parse(body);
  if (typeof lead === "string") return json(400, { ok: false, error: lead });

  // Site wide caps bound what a botnet can send; the inbox cap stops one address being flooded
  const [hour, day, inbox] = await Promise.all([
    bump("site", LIMITS.hour.sec),
    bump("site", LIMITS.day.sec),
    bump(`inbox:${inboxKey(lead.email)}`, LIMITS.inbox.sec),
  ]);
  if (hour > LIMITS.hour.max || day > LIMITS.day.max)
    return json(429, { ok: false, error: "We are getting a lot of requests. Please email contact@anqariondevs.com." });
  const confirm = inbox <= LIMITS.inbox.max;

  const sender = {
    email: process.env.BREVO_SENDER_EMAIL || "mahirachowdhury@anqariondevs.com",
    name: process.env.BREVO_SENDER_NAME || "Mahira Chowdhury, Anqariondevs",
  };
  const team = (process.env.LEAD_TEAM_EMAILS || "shafayets631@gmail.com,zuccedriddo@gmail.com,ceo@anqariondevs.com")
    .split(",")
    .map((e) => e.trim())
    .filter((e) => EMAIL_RE.test(e))
    .map((email) => ({ email }));

  const toTeam = teamEmail(lead);
  const replyTo = process.env.LEAD_REPLY_TO || sender.email;
  const toClient = clientEmail(lead, sender, replyTo);

  try {
    // Team first: a lead must never be lost even if the client copy fails
    await send(apiKey, {
      sender,
      to: team,
      replyTo: { email: lead.email, name: lead.name },
      subject: toTeam.subject,
      htmlContent: toTeam.html,
      textContent: toTeam.text,
      tags: ["lead", lead.mode],
    });
  } catch (err) {
    console.error("lead: team email failed", err);
    return json(502, { ok: false, error: "We could not send your request. Please email contact@anqariondevs.com." });
  }

  if (!confirm) return json(200, { ok: true, confirmation: false });

  try {
    await send(apiKey, {
      sender,
      to: [{ email: lead.email, name: safeName(lead.name) || undefined }],
      replyTo: { email: replyTo, name: sender.name },
      subject: toClient.subject,
      htmlContent: toClient.html,
      textContent: toClient.text,
      tags: ["lead-confirmation", lead.mode],
    });
  } catch (err) {
    console.error("lead: client confirmation failed", err);
    return json(200, { ok: true, confirmation: false });
  }

  return json(200, { ok: true, confirmation: true });
}
