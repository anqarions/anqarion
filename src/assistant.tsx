/**
 * Site assistant: UI + scripted knowledge base in one lazily loaded chunk.
 * Loaded after the page is idle, so it never weighs on first paint.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowCounterClockwiseIcon, ChatCircleDotsIcon, PaperPlaneRightIcon, XIcon } from "@phosphor-icons/react";
import { Arrow } from "./components";


export type SaLink = { label: string; to?: string; href?: string };
export type SaEntry = { id: string; keys: string[]; answer: string; links?: SaLink[]; next?: string[] };

export const SA_START: SaLink = { label: "Start a project", to: "/start" };
export const SA_CALL: SaLink = { label: "Book a call", to: "/start?mode=meeting" };
export const SA_WHATSAPP: SaLink = { label: "WhatsApp", href: "https://wa.me/8801982607414" };
export const SA_EMAIL: SaLink = { label: "Email us", href: "mailto:hello@anqariondevs.com" };

export const SA_SUGGEST = ["What do you build?", "Show me your work", "How long does it take?", "Tell me about security"];

export const SA_FALLBACK = {
  text: "I only talk about Anqariondevs, so I may have missed that. Try asking about our services, security, SEO or timelines. Or reach a real person directly.",
  links: [SA_WHATSAPP, SA_EMAIL],
};

export const KB: SaEntry[] = [
  {
    id: "greet",
    keys: [
      "hi",
      "hello",
      "hey",
      "hiya",
      "howdy",
      "salam",
      "assalamualaikum",
      "yo",
      "sup",
      "good morning",
      "good afternoon",
      "good evening",
      "greetings",
    ],
    answer:
      "Hi there. I can tell you anything about Anqariondevs: what we build, who we build for, security, SEO, timelines and how to get started. What are you working on?",
    next: [
      "What do you build?",
      "Who do you work with?",
      "How do I start?",
    ],
  },
  {
    id: "how-are-you",
    keys: [
      "how are you",
      "how is it going",
      "how are things",
      "hows it going",
      "whats up",
      "how you doing",
    ],
    answer:
      "Doing great, thanks for asking. Even better if I can help you with your website or product. What brings you here today?",
    next: [
      "What do you build?",
      "I want to start a project",
    ],
  },
  {
    id: "what-can-you-do",
    keys: [
      "what can you do",
      "what do you know",
      "help",
      "menu",
      "options",
      "what can i ask",
      "how does this work",
      "commands",
    ],
    answer:
      "I can answer questions about our services, industries we serve, security and system design, SEO and speed, timelines, our process, ownership, support and how to reach the team. Pick a topic or just type your question.",
    next: [
      "What do you build?",
      "Tell me about security",
      "How do I start?",
      "How long does it take?",
    ],
  },
  {
    id: "bot",
    keys: [
      "are you a bot",
      "are you ai",
      "are you human",
      "are you real",
      "is this a robot",
      "are you chatgpt",
      "who made you",
      "who built you",
      "what are you",
    ],
    answer:
      "I am a scripted assistant built by Anqariondevs. I do not use an AI model, so I only answer from what the studio actually offers. For anything I cannot answer, a real engineer is one message away.",
    links: [
      SA_WHATSAPP,
      SA_EMAIL,
    ],
    next: [
      "Talk to a human",
      "What do you build?",
    ],
  },
  {
    id: "joke",
    keys: [
      "tell me a joke",
      "joke",
      "make me laugh",
      "something funny",
      "are you funny",
    ],
    answer:
      "Why did the website go to therapy? It had too many unresolved issues. Ours do not, because we audit every launch before handoff. Anything I can help you with?",
    next: [
      "How do you test before launch?",
      "What do you build?",
    ],
  },
  {
    id: "thanks",
    keys: [
      "thanks",
      "thank you",
      "thx",
      "ty",
      "cheers",
      "appreciate it",
      "thanks a lot",
      "much appreciated",
    ],
    answer:
      "Anytime. When you are ready, a short brief is all it takes to get moving.",
    links: [
      SA_START,
    ],
    next: [
      "Start a project",
      "Book a call",
    ],
  },
  {
    id: "bye",
    keys: [
      "bye",
      "goodbye",
      "see you",
      "later",
      "cya",
      "good night",
      "talk later",
      "ttyl",
    ],
    answer:
      "Talk soon. We are a message away whenever you need us.",
    links: [
      SA_WHATSAPP,
    ],
  },
  {
    id: "ok",
    keys: [
      "ok",
      "okay",
      "alright",
      "got it",
      "i see",
      "understood",
      "makes sense",
      "sure",
      "cool",
      "k",
    ],
    answer:
      "Great. Anything else you would like to know? Most people ask about timelines, our work or how we keep data secure next.",
    next: [
      "How do I start?",
      "How long does it take?",
      "Tell me about security",
    ],
  },
  {
    id: "yes",
    keys: [
      "yes",
      "yeah",
      "yep",
      "yup",
      "definitely",
      "absolutely",
      "of course",
    ],
    answer:
      "Perfect. The quickest next step is a two minute project brief, or a short call if you prefer talking it through.",
    links: [
      SA_START,
      SA_CALL,
    ],
  },
  {
    id: "no",
    keys: [
      "no",
      "nope",
      "nah",
      "not really",
      "not now",
      "maybe later",
    ],
    answer:
      "No problem at all. I am here whenever you want to come back to it. You can also browse our work in the meantime.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Show me your work",
    ],
  },
  {
    id: "compliment",
    keys: [
      "nice",
      "great",
      "awesome",
      "amazing",
      "wow",
      "love it",
      "impressive",
      "beautiful site",
      "cool site",
      "nice website",
      "good job",
    ],
    answer:
      "Thank you, that means a lot. Every site we ship gets the same care. Want one built like this for your business?",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
    ],
  },
  {
    id: "frustrated",
    keys: [
      "useless",
      "stupid",
      "not helpful",
      "you suck",
      "dumb",
      "bad bot",
      "this is bad",
      "annoying",
      "waste of time",
    ],
    answer:
      "Sorry I missed the mark. I only know what Anqariondevs offers, so some questions are outside my range. A real person can help you right away.",
    links: [
      SA_WHATSAPP,
      SA_EMAIL,
    ],
    next: [
      "Talk to a human",
    ],
  },
  {
    id: "sorry",
    keys: [
      "sorry",
      "my bad",
      "oops",
      "apologies",
    ],
    answer:
      "No worries at all. Ask me anything about Anqariondevs and I will do my best.",
    next: [
      "What do you build?",
    ],
  },
  {
    id: "lol",
    keys: [
      "lol",
      "haha",
      "lmao",
      "hehe",
      "rofl",
    ],
    answer:
      "Glad you are having fun. Building websites should feel good too. Anything you want to know?",
    next: [
      "What do you build?",
    ],
  },
  {
    id: "test",
    keys: [
      "test",
      "testing",
      "hello world",
      "ping",
      "are you there",
      "anyone there",
    ],
    answer:
      "Loud and clear. I am here and ready. What would you like to know about Anqariondevs?",
    next: [
      "What do you build?",
      "Who do you work with?",
    ],
  },
  {
    id: "language",
    keys: [
      "bangla",
      "bengali",
      "speak bangla",
      "other language",
      "do you speak",
      "language support",
      "translate",
    ],
    answer:
      "I can only chat in English, but our team is happy to talk on a call or WhatsApp. For multilingual websites, see the multilingual answer.",
    links: [
      SA_WHATSAPP,
      SA_CALL,
    ],
    next: [
      "Do you build multilingual websites?",
    ],
  },
  {
    id: "about",
    keys: [
      "who are you",
      "what is anqariondevs",
      "about anqariondevs",
      "about you",
      "tell me about anqariondevs",
      "the studio",
      "your company",
      "what is this company",
      "nnd",
      "anqarion devs",
    ],
    answer:
      "Anqariondevs is an independent digital studio. We design and engineer websites, web apps and the systems behind them, with a focus on secure system design, protected data and high SEO scores. You talk directly to the engineers building your product.",
    links: [
      { label: "Our vision", to: "/vision" },
    ],
    next: [
      "Who do you work with?",
      "What makes you different?",
    ],
  },
  {
    id: "tagline",
    keys: [
      "build deploy grow",
      "your slogan",
      "tagline",
      "motto",
    ],
    answer:
      "Build. Deploy. Grow. We build the product, deploy it on solid infrastructure, then keep improving it against real performance data.",
    next: [
      "What is your process?",
    ],
  },
  {
    id: "different",
    keys: [
      "what makes you different",
      "why you",
      "choose you",
      "choose",
      "why choose you",
      "why anqariondevs",
      "why should i hire you",
      "unique",
      "stand out",
      "advantage",
      "better than others",
    ],
    answer:
      "Three things. You talk directly to the engineers, not account managers. Security and system design are built in from day one, not patched on later. And every launch is audited for speed and SEO before handoff, with 90+ Lighthouse as the target.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Show me your work",
      "Tell me about security",
    ],
  },
  {
    id: "vision",
    keys: [
      "vision",
      "mission",
      "values",
      "beliefs",
      "philosophy",
      "what do you believe",
      "principles",
    ],
    answer:
      "We believe interaction matters, speed is part of design, products should ship, and foundations come before features. New businesses get crushed when they skip the groundwork, so we pour the concrete first.",
    links: [
      { label: "Our vision", to: "/vision" },
    ],
    next: [
      "What makes you different?",
    ],
  },
  {
    id: "team",
    keys: [
      "team size",
      "how many people",
      "how big is your team",
      "employees",
      "staff",
      "who works there",
      "developers count",
    ],
    answer:
      "We are a small senior team. That is on purpose: the engineers you speak with are the ones building your product, with no hand offs to juniors.",
    links: [
      SA_CALL,
    ],
    next: [
      "How do we communicate?",
    ],
  },
  {
    id: "founder",
    keys: [
      "founder",
      "ceo",
      "owner",
      "who runs anqariondevs",
      "who started anqariondevs",
      "who founded anqariondevs",
      "leadership",
      "who is the ceo",
      "who owns anqariondevs",
      "boss",
    ],
    answer:
      "Anqariondevs is led by Aiden Shoroz, CEO and co-founder, alongside co-founders Shajid Bin Khorshed (CCO) and Shahmir Ahmed Riddo (CTO), a digital systems architect who stays hands on with the engineering. Read the full profile on our leadership page, or book a call to speak with the team directly.",
    links: [
      { label: "Meet Aiden", to: "/aidenshoroz" },
      SA_CALL,
    ],
    next: [
      "Who is Aiden Shoroz?",
      "What makes you different?",
    ],
  },
  {
    id: "aiden",
    keys: [
      "who is aiden shoroz",
      "aiden shoroz",
      "aiden",
      "shoroz",
      "shafayet",
      "shafayet islam shoroz",
      "safayet",
      "aidnth14",
      "about aiden",
      "aiden profile",
      "contact aiden",
      "email aiden",
      "aiden email",
    ],
    answer:
      "Aiden Shoroz (Shafayet Islam Shoroz) is the CEO and co-founder of Anqariondevs and a digital systems architect, focused on system design, web infrastructure, database architecture and rapid, secure deployment. Reach Aiden at ceo@anqariondevs.com, shafayets631@gmail.com or on WhatsApp at +880 1352 569346.",
    links: [
      { label: "View profile", to: "/aidenshoroz" },
      { label: "Email Aiden", href: "mailto:ceo@anqariondevs.com" },
    ],
    next: [
      "What has Aiden built?",
      "Where can I find Aiden online?",
    ],
  },
  {
    id: "aiden-projects",
    keys: [
      "what has aiden built",
      "aiden projects",
      "aidens projects",
      "projects by aiden",
      "aiden shoroz projects",
      "dearly",
      "heydearly",
      "wishme",
      "wish me",
      "heywishme",
      "img2mesh",
      "image to mesh",
      "what is dearly",
      "what is wishme",
      "what is img2mesh",
    ],
    answer:
      "Besides leading Anqariondevs, Aiden has built Dearly (heydearly.xyz), a letters and bouquets app; WishMe (heywishme.vercel.app); and img2mesh, an image to 3D mesh project on GitHub.",
    links: [
      { label: "Dearly", href: "https://heydearly.xyz/" },
      { label: "WishMe", href: "https://heywishme.vercel.app/" },
      { label: "img2mesh", href: "https://github.com/aidnth14/img2mesh" },
    ],
    next: [
      "Where can I find Aiden online?",
      "Who is Aiden Shoroz?",
    ],
  },
  {
    id: "aiden-education",
    keys: [
      "aiden education",
      "did aiden go to harvard",
      "aiden harvard",
      "aiden stanford",
      "go to harvard",
      "did aiden study",
      "aiden study",
      "certifications does aiden have",
      "what certifications",
      "aiden courses",
      "aidens education",
      "where did aiden study",
      "aiden qualifications",
      "aiden certifications",
      "aiden certificates",
      "aiden degree",
      "education",
      "qualifications",
      "certifications",
      "harvard",
      "stanford",
      "johns hopkins",
      "university of pennsylvania",
      "upenn",
      "coursera",
    ],
    answer:
      "Aiden has completed online certificates through Coursera: AI in Healthcare Capstone (Stanford University, Aug 2026), Artificial Intelligence 101 (Harvard University, Jun 2026), Robotics: Autonomous Mobile Robots (University of Pennsylvania, Nov 2025) and HTML, CSS and JavaScript for Web Developers (Johns Hopkins University, Mar 2024).",
    links: [
      { label: "View profile", to: "/aidenshoroz" },
    ],
    next: [
      "What has Aiden built?",
      "Who is Aiden Shoroz?",
    ],
  },
  {
    id: "aiden-socials",
    keys: [
      "where can i find aiden online",
      "aiden online",
      "aiden socials",
      "aiden social media",
      "aiden instagram",
      "aiden facebook",
      "aiden github",
      "aiden linkedin",
      "aiden dev to",
      "aiden devto",
      "aiden itch",
      "aiden itch io",
      "follow aiden",
    ],
    answer:
      "You can find Aiden on LinkedIn (linkedin.com/in/shafayet-islam-shoroz-a22405417), Instagram (instagram.com/aidnth14), Behance (behance.net/aidenshoroz), Facebook (facebook.com/aiden.shoroz), GitHub (github.com/aidnth14), DEV (dev.to/aidnth14) and itch.io (aiden-shoroz.itch.io). All profiles are listed on the leadership page.",
    links: [
      { label: "View profile", to: "/aidenshoroz" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/shafayet-islam-shoroz-a22405417/" },
      { label: "GitHub", href: "https://github.com/aidnth14" },
      { label: "Instagram", href: "https://www.instagram.com/aidnth14/" },
    ],
    next: [
      "What has Aiden built?",
      "Who is Aiden Shoroz?",
    ],
  },
  {
    id: "freelancer-vs-studio",
    keys: [
      "are you freelancers",
      "freelancer or agency",
      "studio or agency",
      "agency",
      "are you an agency",
      "difference between studio and agency",
    ],
    answer:
      "We are an independent studio. You get the focus of a small team with the process and reliability of a proper studio: planning sessions, staging URLs, documented handover and support after launch.",
    next: [
      "What is your process?",
      "What happens after launch?",
    ],
  },
  {
    id: "location",
    keys: [
      "where are you",
      "location",
      "based",
      "country",
      "where located",
      "office",
      "address",
      "bangladesh",
      "dhaka",
    ],
    answer:
      "We work remotely with clients anywhere, from GMT+6. There is no need to meet in person: calls, WhatsApp and live staging links keep everything moving.",
    links: [
      SA_CALL,
    ],
    next: [
      "What are your working hours?",
    ],
  },
  {
    id: "hours",
    keys: [
      "working hours",
      "office hours",
      "when are you available",
      "available times",
      "business hours",
      "timezone",
      "time zone",
      "gmt",
    ],
    answer:
      "Call slots run 10:00 to 12:00, 14:00 to 17:00 and 19:00 to 22:00 (GMT+6). The evening slot works well for Europe and the US. You can also suggest a time by email.",
    links: [
      SA_CALL,
      SA_EMAIL,
    ],
    next: [
      "Book a call",
    ],
  },
  {
    id: "remote",
    keys: [
      "remote",
      "work remotely",
      "international clients",
      "outside bangladesh",
      "work with usa",
      "work with uk",
      "work with europe",
      "overseas",
      "abroad",
    ],
    answer:
      "Yes. We work with clients internationally. Everything runs remotely through calls, chat and live staging URLs, so distance never slows the project down.",
    links: [
      SA_CALL,
    ],
    next: [
      "What are your working hours?",
    ],
  },
  {
    id: "experience",
    keys: [
      "experience",
      "how long have you been",
      "years in business",
      "track record",
      "how experienced",
      "portfolio size",
    ],
    answer:
      "The best proof is live work. Polrware, Drydown and piven llya are all shipped and public, and you can preview them on our projects page.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Show me your work",
    ],
  },
  {
    id: "legit",
    keys: [
      "is this legit",
      "are you legit",
      "can i trust you",
      "trustworthy",
      "scam",
      "real company",
      "reliable",
      "credible",
    ],
    answer:
      "Fair question. Our work is live and public, our terms are published, you pay in milestones, get a two day full refund window after confirmation, and you own every line of code at the end.",
    links: [
      { label: "View projects", to: "/projects" },
      { label: "Read the terms", to: "/legal" },
    ],
    next: [
      "How do payments work?",
      "Do I own the code?",
    ],
  },
  {
    id: "reviews",
    keys: [
      "reviews",
      "testimonials",
      "references",
      "past clients",
      "client feedback",
      "ratings",
      "case studies",
    ],
    answer:
      "Our projects page shows real, live work you can click through yourself. If you want to speak to a reference, ask on a call.",
    links: [
      { label: "View projects", to: "/projects" },
      SA_CALL,
    ],
    next: [
      "Show me your work",
    ],
  },
  {
    id: "who",
    keys: [
      "who do you work with",
      "who are your clients",
      "ideal client",
      "target client",
      "who is this for",
      "is this for me",
      "right for me",
      "good fit",
      "who do you build for",
    ],
    answer:
      "We focus on two kinds of business. Industrial companies (manufacturers, factories, engineering firms, suppliers) whose work has outgrown their website, and new businesses that want to launch on a solid foundation from day one.",
    links: [
      SA_START,
    ],
    next: [
      "I run a factory",
      "I am launching a new business",
    ],
  },
  {
    id: "industrial",
    keys: [
      "industrial",
      "industry",
      "industrial company",
      "industrial website",
      "b2b industrial",
      "heavy industry",
    ],
    answer:
      "Industrial companies are one of our two focus areas. Buyers judge you online before they call, so we build websites that earn trust in seconds, show your capabilities clearly and turn visitors into quote requests.",
    links: [
      SA_START,
    ],
    next: [
      "Product catalogues",
      "Quote request forms",
      "How do I start?",
    ],
  },
  {
    id: "day-one",
    keys: [
      "new business",
      "launching a business",
      "just started",
      "startup",
      "start up",
      "founder",
      "day one",
      "first website",
      "new company",
      "brand new business",
      "i am launching",
    ],
    answer:
      "Day one businesses are our other focus. We take the foundation off your plate: brand, website, hosting, backups and full ownership, so every customer you win lands somewhere that looks ready for them.",
    links: [
      SA_START,
    ],
    next: [
      "Brand and logo",
      "How do I start?",
      "How long does it take?",
    ],
  },
  {
    id: "mid-size",
    keys: [
      "medium business",
      "mid size company",
      "established company",
      "large company",
      "enterprise",
      "corporate",
      "big company",
    ],
    answer:
      "Our sweet spot is industrial companies and new businesses. If you are somewhere in between, tell us about your project and we will be honest about whether we are the right fit.",
    links: [
      SA_START,
      SA_CALL,
    ],
  },
  {
    id: "small-business",
    keys: [
      "small business",
      "local business",
      "shop",
      "small company",
      "family business",
      "sme",
    ],
    answer:
      "If you are just starting out or relaunching properly, we would love to help. We set the foundation right the first time so you never pay to rebuild.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "solo",
    keys: [
      "personal website",
      "personal brand",
      "portfolio site",
      "for myself",
      "freelancer website",
      "my own website",
      "cv website",
      "resume site",
    ],
    answer:
      "We can build personal brand and portfolio sites, especially for professionals launching something new. A focused launch site usually fits our Launch Sprint (2 to 4 weeks).",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "nonprofit",
    keys: [
      "nonprofit",
      "non profit",
      "ngo",
      "charity",
      "foundation website",
    ],
    answer:
      "We focus on industrial and day one businesses, but if your organisation is launching something new, send us a brief and we will tell you honestly if we are a fit.",
    links: [
      SA_START,
    ],
  },
  {
    id: "ind-manufacturing",
    keys: [
      "manufacturer",
      "manufacturing",
      "i run a factory",
      "factory",
      "factory website",
      "plant",
      "production company",
      "manufacturing company",
    ],
    answer:
      "Yes, we build for this. Manufacturers win business on credibility, so we put your capabilities, certifications and production capacity front and center, with a clear path to request a quote. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-steel",
    keys: [
      "steel",
      "steel mill",
      "steel company",
      "metal",
      "metal fabrication",
      "fabrication",
      "iron",
      "aluminium",
      "aluminum",
      "welding",
    ],
    answer:
      "Yes, we build for this. For metal and fabrication businesses we focus on capability pages, project galleries and spec sheets buyers actually read, plus quote forms that capture the details you need. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-textile",
    keys: [
      "textile",
      "garments",
      "garment factory",
      "apparel manufacturer",
      "rmg",
      "knitwear",
      "fabric",
      "clothing manufacturer",
      "denim",
    ],
    answer:
      "Yes, we build for this. For textile and garment manufacturers we build sites that speak to international buyers: compliance, capacity, product ranges and fast quote requests. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-chemical",
    keys: [
      "chemical",
      "chemicals",
      "chemical company",
      "paints",
      "coatings",
      "adhesives",
      "lab",
    ],
    answer:
      "Yes, we build for this. For chemical and coatings companies we organise product ranges, technical data sheets and safety documents so buyers find what they need fast. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-pharma",
    keys: [
      "pharmaceutical",
      "pharma",
      "medicine manufacturer",
      "drug company",
      "healthcare manufacturer",
    ],
    answer:
      "Yes, we build for this. For pharmaceutical manufacturers we focus on credibility and clarity: certifications, product portfolios and secure contact flows. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-food",
    keys: [
      "food processing",
      "food factory",
      "beverage",
      "bakery production",
      "food manufacturer",
      "agro processing",
      "dairy",
    ],
    answer:
      "Yes, we build for this. For food and beverage producers we show product lines, quality standards and distribution reach, with simple enquiry and distributor forms. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-packaging",
    keys: [
      "packaging",
      "cartons",
      "corrugated",
      "packaging company",
      "labels",
      "printing press",
      "printing",
    ],
    answer:
      "Yes, we build for this. For packaging and printing companies we build visual product catalogues and quote forms that capture sizes, quantities and materials. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-plastics",
    keys: [
      "plastic",
      "plastics",
      "injection molding",
      "polymer",
      "pvc",
      "rubber",
    ],
    answer:
      "Yes, we build for this. For plastics and polymer manufacturers we present processes, materials and product ranges clearly, with quote requests built around your specs. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-machinery",
    keys: [
      "machinery",
      "machines",
      "equipment manufacturer",
      "industrial equipment",
      "tools",
      "heavy machinery",
      "spare parts",
    ],
    answer:
      "Yes, we build for this. For machinery and equipment makers we build product catalogues with specs, downloads and enquiry forms per product. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-electrical",
    keys: [
      "electrical",
      "electrical equipment",
      "cables",
      "transformers",
      "switchgear",
      "electronics manufacturer",
      "electronics",
    ],
    answer:
      "Yes, we build for this. For electrical and electronics manufacturers we structure large product ranges with fast search and clear technical details. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-automotive",
    keys: [
      "automotive",
      "auto parts",
      "car parts",
      "vehicle parts",
      "motorcycle parts",
    ],
    answer:
      "Yes, we build for this. For automotive parts suppliers we focus on searchable catalogues and B2B enquiry flows. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-construction",
    keys: [
      "construction",
      "construction company",
      "contractor",
      "builder",
      "civil engineering",
      "real estate developer",
      "infrastructure",
    ],
    answer:
      "Yes, we build for this. For construction and civil engineering firms we showcase completed projects, capabilities and safety standards, with tender and enquiry forms. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-engineering",
    keys: [
      "engineering firm",
      "engineering company",
      "engineering consultancy",
      "consulting engineers",
      "mechanical engineering",
      "structural engineering",
    ],
    answer:
      "Yes, we build for this. For engineering firms we turn complex capabilities into clear service pages and case studies that build trust with serious clients. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-logistics",
    keys: [
      "logistics",
      "shipping",
      "freight",
      "transport company",
      "warehousing",
      "warehouse",
      "courier",
      "supply chain",
    ],
    answer:
      "Yes, we build for this. For logistics and warehousing companies we highlight coverage, capacity and reliability, with quote and booking request forms. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-energy",
    keys: [
      "solar",
      "energy",
      "renewable",
      "power company",
      "generator",
      "oil and gas",
      "utilities",
    ],
    answer:
      "Yes, we build for this. For energy and solar companies we explain products and projects clearly and capture qualified leads with structured enquiry forms. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-furniture",
    keys: [
      "furniture",
      "furniture factory",
      "wood",
      "woodwork",
      "interior manufacturer",
      "cabinetry",
    ],
    answer:
      "Yes, we build for this. For furniture makers we build visual catalogues that show craftsmanship and handle trade and bulk enquiries. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-supplier",
    keys: [
      "supplier",
      "distributor",
      "wholesale",
      "wholesaler",
      "trading company",
      "import export",
      "importer",
      "exporter",
      "b2b supplier",
    ],
    answer:
      "Yes, we build for this. For suppliers and distributors we build catalogues, brand pages and quote request flows that make ordering from you easy. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-agriculture",
    keys: [
      "agriculture",
      "farm",
      "agro",
      "fertilizer",
      "seeds",
      "farming equipment",
      "poultry",
      "fisheries",
    ],
    answer:
      "Yes, we build for this. For agricultural businesses we present products and capacity clearly and make it easy for buyers and distributors to reach you. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-ecom-startup",
    keys: [
      "online store startup",
      "start an online store",
      "sell online",
      "dropshipping",
      "new ecommerce brand",
      "ecommerce startup",
      "d2c brand",
      "clothing brand",
    ],
    answer:
      "Yes, we build for this. For new online brands we build fast storefronts like Polrware, with product pages that load instantly and a checkout flow built to convert. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-restaurant",
    keys: [
      "restaurant",
      "cafe",
      "coffee shop",
      "food business",
      "cloud kitchen",
      "catering",
    ],
    answer:
      "Yes, we build for this. For new food businesses we build quick, mobile first sites with menus, location and ordering or reservation links. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-clinic",
    keys: [
      "clinic",
      "doctor",
      "dental",
      "medical practice",
      "healthcare startup",
      "pharmacy",
    ],
    answer:
      "Yes, we build for this. For new healthcare practices we build calm, trustworthy sites with clear services, booking links and careful handling of contact data. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-consultancy",
    keys: [
      "consultancy",
      "consultant",
      "agency startup",
      "professional services",
      "law firm",
      "accounting firm",
      "lawyer",
      "accountant",
    ],
    answer:
      "Yes, we build for this. For new professional services firms we build credible sites that explain your services and turn visitors into booked calls. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-saas",
    keys: [
      "saas",
      "software startup",
      "app startup",
      "tech startup",
      "platform startup",
      "software product",
    ],
    answer:
      "Yes, we build for this. For SaaS founders we build the marketing site and the product itself: frontend, backend API, database and cloud deployment, ready to scale. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-education",
    keys: [
      "school",
      "education",
      "training center",
      "coaching",
      "course",
      "online course",
      "academy",
      "tutoring",
    ],
    answer:
      "Yes, we build for this. For new education businesses we build clear course pages, enrollment forms and fast mobile experiences. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-realestate",
    keys: [
      "real estate",
      "property",
      "realtor",
      "property listings",
      "apartments",
      "housing",
    ],
    answer:
      "Yes, we build for this. For new real estate businesses we build listing pages with fast search, galleries and enquiry forms. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-events",
    keys: [
      "events",
      "event company",
      "wedding planner",
      "event management",
      "conference",
    ],
    answer:
      "Yes, we build for this. For new event businesses we build visual sites with packages, galleries and booking enquiries. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-fitness",
    keys: [
      "gym",
      "fitness",
      "yoga studio",
      "personal trainer",
      "sports club",
    ],
    answer:
      "Yes, we build for this. For new fitness businesses we build energetic, fast sites with class schedules, pricing and sign up links. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-beauty",
    keys: [
      "salon",
      "beauty",
      "spa",
      "cosmetics",
      "skincare brand",
      "barber",
    ],
    answer:
      "Yes, we build for this. For new beauty brands and salons we build polished sites with services, booking links and product showcases. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-travel",
    keys: [
      "travel agency",
      "tour",
      "tourism",
      "hotel",
      "resort",
      "guest house",
    ],
    answer:
      "Yes, we build for this. For new travel and hospitality businesses we build visual sites with packages, booking enquiries and fast mobile pages. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "ind-fragrance",
    keys: [
      "perfume",
      "fragrance",
      "scent",
      "catalogue app",
      "collection app",
    ],
    answer:
      "Yes, we build for this. That is right up our street. Drydown, one of our projects, is a fragrance diary with instant search across 24,000+ scents. Every site ships fast, secure and SEO ready, with 90+ Lighthouse scores as the target.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does it take?",
      "Show me your work",
    ],
  },
  {
    id: "services",
    keys: [
      "what do you build",
      "what do you do",
      "services",
      "what do you offer",
      "offerings",
      "your services",
      "what services",
      "capabilities",
      "what can you build",
    ],
    answer:
      "We build high converting websites, web applications, storefronts, mobile apps and the backend systems behind them. Every build covers design, frontend, backend, database and cloud deployment, then ongoing optimization against real data.",
    links: [
      { label: "See services", to: "/services" },
    ],
    next: [
      "Do you build mobile apps?",
      "Tell me about security",
      "How do I start?",
    ],
  },
  {
    id: "website",
    keys: [
      "website",
      "build a website",
      "need a website",
      "make a website",
      "create a website",
      "new website",
      "business website",
      "company website",
      "site",
    ],
    answer:
      "Yes, websites are our core. We design and build them from scratch around your business, never from a template, with speed, security and SEO built in from the first line of code.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "How long does a website take?",
    ],
  },
  {
    id: "landing",
    keys: [
      "landing page",
      "one page",
      "single page",
      "one pager",
      "launch page",
      "coming soon page",
      "waitlist page",
    ],
    answer:
      "A landing page is a perfect fit for our Launch Sprint. It is fast to ship, built to convert, and set up with SEO and analytics ready from day one.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "ecommerce",
    keys: [
      "ecommerce",
      "e commerce",
      "online store",
      "online shop",
      "storefront",
      "sell products online",
      "shopping cart",
      "webshop",
    ],
    answer:
      "Yes. We build custom storefronts like Polrware: product pages that load in under a second, interactive product views, smooth checkout and secure payment integrations.",
    links: [
      { label: "View projects", to: "/projects" },
      SA_START,
    ],
    next: [
      "How do I start?",
      "Do you integrate payments?",
    ],
  },
  {
    id: "webapp",
    keys: [
      "web app",
      "web apps",
      "do you build web apps",
      "web application",
      "web applications",
      "portal",
      "platform",
      "dashboard",
      "admin panel",
      "internal tool",
      "crm",
      "erp",
      "management system",
      "software",
    ],
    answer:
      "Yes. Full Product Builds cover frontend, backend API, database design and cloud deployment, including auth, billing and integrations. Typical timeline is 4 to 10 weeks.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "Tell me about system design",
    ],
  },
  {
    id: "mvp",
    keys: [
      "mvp",
      "minimum viable product",
      "prototype",
      "proof of concept",
      "poc",
      "validate idea",
      "test my idea",
    ],
    answer:
      "MVPs are a great fit. We help you scope the smallest version that proves the idea, then build it on foundations that can scale, so you never rebuild from zero.",
    links: [
      SA_START,
    ],
    next: [
      "How long does an MVP take?",
      "How do I start?",
    ],
  },
  {
    id: "redesign",
    keys: [
      "redesign",
      "revamp",
      "rebuild",
      "refresh my website",
      "update my website",
      "modernize",
      "old website",
      "outdated website",
      "new look",
    ],
    answer:
      "Yes. We rebuild outdated sites from the ground up with modern design, much faster load times and clean SEO, while protecting the rankings you already have.",
    links: [
      SA_START,
    ],
    next: [
      "Will I lose my Google rankings?",
      "How do I start?",
    ],
  },
  {
    id: "catalogue",
    keys: [
      "product catalogues",
      "product catalogue",
      "product catalog",
      "catalog",
      "catalogue",
      "product listing",
      "product pages",
      "spec sheets",
      "brochure",
    ],
    answer:
      "Product catalogues are one of our specialities for industrial clients: searchable product ranges, specs, downloads and an enquiry button on every product.",
    links: [
      SA_START,
    ],
    next: [
      "Quote request forms",
      "Show me your work",
    ],
  },
  {
    id: "quotes",
    keys: [
      "quote request forms",
      "quote form",
      "request a quote",
      "rfq",
      "enquiry form",
      "inquiry form",
      "lead form",
      "lead capture",
      "contact form",
      "lead generation",
    ],
    answer:
      "We build quote and enquiry forms that ask buyers the right questions, so the leads you receive are qualified and ready to price. Submissions can go to email or your CRM.",
    links: [
      SA_START,
    ],
    next: [
      "Product catalogues",
      "Tell me about security",
    ],
  },
  {
    id: "cms",
    keys: [
      "cms",
      "edit content",
      "edit",
      "edit my website",
      "update content myself",
      "content management",
      "admin access",
      "edit text",
      "add products myself",
      "manage content",
    ],
    answer:
      "Yes. We can build an admin area so your team updates products, pages and posts without touching code. Mention it in your brief and we scope it in.",
    links: [
      SA_START,
    ],
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "blog",
    keys: [
      "blog",
      "news section",
      "articles",
      "posts",
      "content section",
      "resources page",
    ],
    answer:
      "Yes. We can add a blog or news section that is easy to update and structured for SEO, so every article helps you rank.",
    links: [
      SA_START,
    ],
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "multilingual",
    keys: [
      "multilingual",
      "multiple languages",
      "two languages",
      "translation",
      "arabic",
      "chinese",
      "english and bangla",
      "localization",
      "rtl",
    ],
    answer:
      "Yes, we can build multilingual sites with proper language switching and SEO for each language. Mention the languages in your brief.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "booking",
    keys: [
      "booking system",
      "appointments",
      "reservations",
      "scheduling",
      "book online",
      "calendar booking",
    ],
    answer:
      "Yes. We can build booking and scheduling into your site or app, or integrate a tool you already use.",
    links: [
      SA_START,
    ],
  },
  {
    id: "payments",
    keys: [
      "do you integrate payments",
      "payment gateway",
      "payments",
      "stripe",
      "paypal",
      "bkash",
      "nagad",
      "sslcommerz",
      "checkout",
      "accept payments",
      "card payments",
    ],
    answer:
      "Yes. We integrate payment gateways into storefronts and apps through the provider's secure flows, so card data never touches your servers. Tell us which provider you want to use.",
    links: [
      SA_START,
    ],
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "integrations",
    keys: [
      "integrations",
      "integrate",
      "api integration",
      "third party",
      "connect my tools",
      "zapier",
      "crm integration",
      "erp integration",
      "email marketing",
    ],
    answer:
      "Yes. We connect your site or app to the tools you already use through their APIs: CRMs, email, payments, inventory and more. Paid third party services are billed separately.",
    links: [
      SA_START,
    ],
  },
  {
    id: "email-transactional",
    keys: [
      "transactional email",
      "email notifications",
      "order emails",
      "automated emails",
      "notifications",
    ],
    answer:
      "Yes. Our backends handle transactional email like order confirmations, form notifications and password resets.",
    next: [
      "Tell me about system design",
    ],
  },
  {
    id: "realtime",
    keys: [
      "real time",
      "realtime",
      "live updates",
      "websockets",
      "chat feature",
      "live tracking",
      "order workflow",
    ],
    answer:
      "Yes. We build real time features with WebSockets, like live order workflows, notifications and dashboards.",
    next: [
      "What tech do you use?",
    ],
  },
  {
    id: "mobile",
    keys: [
      "do you build mobile apps",
      "mobile",
      "mobile app",
      "app",
      "ios",
      "android",
      "iphone app",
      "phone app",
      "react native",
      "play store",
      "app store",
    ],
    answer:
      "Yes. We build iOS and Android apps with React Native: native gestures, offline support and push notifications, from one shared codebase so you ship faster.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
      "What tech do you use?",
    ],
  },
  {
    id: "offline",
    keys: [
      "offline",
      "offline mode",
      "works without internet",
      "offline first",
    ],
    answer:
      "Our mobile apps can be built offline first, so they keep working with poor connections and sync when back online.",
    next: [
      "Do you build mobile apps?",
    ],
  },
  {
    id: "push",
    keys: [
      "push notifications",
      "push",
      "app notifications",
    ],
    answer:
      "Yes. Push notifications are part of our mobile app builds.",
    next: [
      "Do you build mobile apps?",
    ],
  },
  {
    id: "design",
    keys: [
      "ui design",
      "ux design",
      "ui ux",
      "design only",
      "web design",
      "figma",
      "interface design",
      "user experience",
      "wireframes",
    ],
    answer:
      "Design is part of every build: structure, wireframes and visuals during days 3 to 6 of our process. We design for interaction and speed, not just looks.",
    links: [
      SA_START,
    ],
    next: [
      "What is your process?",
    ],
  },
  {
    id: "design-system",
    keys: [
      "design system",
      "component library",
      "style guide",
      "ui kit",
    ],
    answer:
      "Yes. We build design systems so your product stays consistent as it grows, and your team can reuse components.",
  },
  {
    id: "brand",
    keys: [
      "brand and logo",
      "branding",
      "logo",
      "logo design",
      "brand identity",
      "visual identity",
      "rebrand",
      "brand kit",
    ],
    answer:
      "For day one businesses we cover brand and launch site together, so your logo, colours and website are consistent from the start.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "copywriting",
    keys: [
      "copywriting",
      "write content",
      "content writing",
      "text for website",
      "who writes the content",
      "website copy",
    ],
    answer:
      "We help shape the structure and messaging of every page so it reads clearly and ranks well. If you need full copywriting, mention it in your brief and we will scope it.",
    links: [
      SA_START,
    ],
  },
  {
    id: "hosting-q",
    keys: [
      "do you offer hosting",
      "hosting",
      "host my website",
      "web hosting",
      "server",
      "vps",
      "where is it hosted",
    ],
    answer:
      "We handle deployment, SSL and automated backups, and can set up hosting for you. Hosting fees are billed separately unless included, and the accounts are in your name.",
    next: [
      "Do I own the code?",
      "How do I start?",
    ],
  },
  {
    id: "domain",
    keys: [
      "domain",
      "domain name",
      "buy a domain",
      "dns",
      "my domain",
      ".com",
    ],
    answer:
      "We can register and connect your domain. Domain fees are billed separately unless included, and the domain is always registered in your name.",
    next: [
      "Do you offer hosting?",
    ],
  },
  {
    id: "business-email",
    keys: [
      "business email",
      "email setup",
      "professional email",
      "company email",
      "google workspace",
      "outlook",
    ],
    answer:
      "We can help connect your domain to a business email provider during launch. The email service itself is billed by the provider.",
  },
  {
    id: "analytics",
    keys: [
      "analytics",
      "google analytics",
      "tracking visitors",
      "visitor stats",
      "traffic stats",
      "conversion tracking",
    ],
    answer:
      "We do not add tracking by default. If you want analytics, we set it up as part of the approved scope, privacy friendly where possible.",
    next: [
      "Do you use cookies?",
    ],
  },
  {
    id: "wordpress",
    keys: [
      "wordpress",
      "wix",
      "squarespace",
      "webflow",
      "shopify",
      "template",
      "website builder",
      "elementor",
    ],
    answer:
      "We build custom with modern code instead of page builders. That is how we hit sub second load times, strict security and 90+ Lighthouse scores, and you never hit a template's limits.",
    next: [
      "Why not use Wix?",
      "What tech do you use?",
    ],
  },
  {
    id: "migration",
    keys: [
      "migrate",
      "migration",
      "move my website",
      "transfer my site",
      "switch from wordpress",
      "move from wix",
    ],
    answer:
      "Yes. We rebuild and move your site onto modern infrastructure, set up redirects so old links keep working, and protect your existing search rankings.",
    links: [
      SA_START,
    ],
    next: [
      "Will I lose my Google rankings?",
    ],
  },
  {
    id: "speed-overhaul",
    keys: [
      "speed and seo overhaul",
      "optimize my site",
      "my site is slow",
      "speed up my website",
      "improve speed",
      "fix my website",
    ],
    answer:
      "Our Speed & SEO Overhaul is a 1 to 2 week targeted refactor of your existing site to hit 90+ Core Web Vitals, accessibility compliance and clean search indexing, with a before and after report.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "ai-features",
    keys: [
      "ai",
      "chatbot",
      "ai features",
      "machine learning",
      "openai",
      "gpt",
      "automation",
    ],
    answer:
      "We can integrate AI features and automation into your product through third party APIs where it adds real value. Usage costs of those services are billed separately.",
    links: [
      SA_START,
    ],
  },
  {
    id: "scope-change",
    keys: [
      "change scope",
      "add features later",
      "scope creep",
      "more features",
      "upgrade later",
      "extend the project",
    ],
    answer:
      "Absolutely. Projects can grow. Major scope expansions, like turning a marketing site into a full web app, get a separate quote added to the base budget, so nothing is a surprise.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "not-offered",
    keys: [
      "social media marketing",
      "facebook ads",
      "google ads",
      "ads",
      "paid ads",
      "influencer",
      "video production",
      "photography",
      "printing services",
      "seo backlinks",
      "backlinks",
    ],
    answer:
      "That is outside what we do. We focus on websites, apps, systems, technical SEO and performance. We are happy to build a site that makes your marketing work harder though.",
    next: [
      "Tell me about SEO",
      "What do you build?",
    ],
  },
  {
    id: "games",
    keys: [
      "game",
      "game development",
      "unity",
      "video game",
    ],
    answer:
      "Games are not our focus. We build websites, web apps, mobile apps and the systems behind them.",
    next: [
      "What do you build?",
    ],
  },
  {
    id: "security",
    keys: [
      "tell me about security",
      "security",
      "secure",
      "safe",
      "data safe",
      "is my data safe",
      "is it secure",
      "website security",
      "cyber security",
      "cybersecurity",
      "protect my website",
    ],
    answer:
      "Security and system design are at the core of what we do. We design data structures and backends to resist breaches from the start: locked down access, secure APIs, encrypted connections, automated backups and infrastructure that stays stable as you scale.",
    links: [
      { label: "See services", to: "/services" },
    ],
    next: [
      "Tell me about system design",
      "Can my site get hacked?",
    ],
  },
  {
    id: "system-design",
    keys: [
      "tell me about system design",
      "system design",
      "architecture",
      "software architecture",
      "backend architecture",
      "technical architecture",
      "how do you design systems",
    ],
    answer:
      "We plan architecture before code: how data flows, who can access what, how it scales and how it recovers. That means clean APIs, well structured databases, caching where it matters and zero downtime deployments.",
    next: [
      "Tell me about databases",
      "How do you handle scaling?",
    ],
  },
  {
    id: "data-structure",
    keys: [
      "data structure",
      "data structures",
      "database",
      "database design",
      "tell me about databases",
      "data model",
      "schema",
      "data architecture",
    ],
    answer:
      "We design databases around how your business actually works: clear relationships, strict access rules and indexes for speed. We work with PostgreSQL, MySQL, MongoDB and Redis, choosing what fits.",
    next: [
      "Tell me about security",
      "What tech do you use?",
    ],
  },
  {
    id: "hack",
    keys: [
      "can my site get hacked",
      "get hacked",
      "hacked",
      "hack",
      "hacker",
      "hackers",
      "breach",
      "data breach",
      "attack",
      "vulnerable",
      "vulnerability",
    ],
    answer:
      "No system on earth is 100% unbreachable, and anyone promising that is not being honest. What we do is design to resist breaches: least privilege access, secure APIs, strict headers, encrypted connections, updated dependencies and automated backups so you can always recover.",
    next: [
      "Do you do backups?",
      "Tell me about security headers",
    ],
  },
  {
    id: "unbreachable",
    keys: [
      "unbreachable",
      "unhackable",
      "100 secure",
      "completely secure",
      "fully secure",
      "guarantee security",
    ],
    answer:
      "Honest answer: no one can guarantee a system is unhackable. We build to resist breaches from the ground up and to recover fast if anything ever happens. That honesty is part of why clients trust us.",
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "encryption",
    keys: [
      "encryption",
      "encrypted",
      "https",
      "ssl",
      "tls",
      "certificate",
      "padlock",
    ],
    answer:
      "Every site we ship runs on HTTPS with SSL included, and sensitive data is protected in transit and at rest wherever the project needs it.",
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "passwords",
    keys: [
      "passwords",
      "password storage",
      "login security",
      "authentication",
      "auth",
      "sign in",
      "user accounts",
      "2fa",
      "two factor",
    ],
    answer:
      "We build authentication with established, secure methods: passwords are never stored in plain text, sessions are protected, and extra layers like two factor can be added when your project needs them.",
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "access-control",
    keys: [
      "access control",
      "roles",
      "permissions",
      "user roles",
      "admin roles",
      "who can see data",
      "role based",
    ],
    answer:
      "We design role based access so each person only sees and changes what they should. It is one of the simplest and strongest protections there is.",
    next: [
      "Tell me about databases",
    ],
  },
  {
    id: "headers",
    keys: [
      "tell me about security headers",
      "security headers",
      "csp",
      "content security policy",
      "hsts",
      "xss",
      "clickjacking",
      "owasp",
    ],
    answer:
      "We ship strict security headers including Content Security Policy, HSTS and frame protection. Our own site runs the same setup, and we audit these with external scanners before launch.",
    next: [
      "Can my site get hacked?",
    ],
  },
  {
    id: "backups",
    keys: [
      "do you do backups",
      "backups",
      "backup",
      "data loss",
      "restore",
      "recovery",
      "disaster recovery",
    ],
    answer:
      "Yes. Automated backups are included in our builds, so your data can be restored if anything goes wrong. Recovery plans are part of the system design, not an afterthought.",
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "scaling",
    keys: [
      "how do you handle scaling",
      "scale",
      "scaling",
      "scalable",
      "high traffic",
      "traffic spikes",
      "lots of users",
      "grow big",
      "load",
    ],
    answer:
      "We design for growth from day one: caching with Redis, efficient database queries, containerised deployments with Docker and cloud infrastructure that can scale up when traffic spikes.",
    next: [
      "Tell me about uptime",
    ],
  },
  {
    id: "uptime",
    keys: [
      "tell me about uptime",
      "uptime",
      "downtime",
      "availability",
      "site down",
      "high availability",
      "reliability",
    ],
    answer:
      "We deploy with zero downtime pipelines and monitor continuously after launch. High availability database setups are available for products that need them.",
    next: [
      "What happens after launch?",
    ],
  },
  {
    id: "ddos",
    keys: [
      "ddos",
      "bot attacks",
      "spam bots",
      "firewall",
      "waf",
      "rate limiting",
    ],
    answer:
      "We protect forms and APIs against spam and abuse with rate limiting and validation, and can enable firewall rules on your hosting platform for extra protection.",
    next: [
      "Tell me about security",
    ],
  },
  {
    id: "api-security",
    keys: [
      "api security",
      "secure api",
      "rest api",
      "api keys",
      "tokens",
      "jwt",
    ],
    answer:
      "Our APIs validate every request, keep keys out of the browser, and only expose what each client needs. API keys are handed to you at project closure.",
    next: [
      "Tell me about system design",
    ],
  },
  {
    id: "pentest",
    keys: [
      "penetration test",
      "pen test",
      "security audit",
      "vulnerability scan",
      "security testing",
      "audit",
    ],
    answer:
      "We audit configuration and security headers before launch with external scanners. If you need a formal penetration test, we are happy to work with the auditor of your choice.",
    next: [
      "Tell me about security headers",
    ],
  },
  {
    id: "compliance",
    keys: [
      "gdpr",
      "compliance",
      "pci",
      "pci dss",
      "data protection",
      "privacy law",
      "hipaa",
    ],
    answer:
      "We build privacy first: no tracking cookies unless requested and no data sharing. For card payments we use providers' secure flows so card data stays off your servers. Tell us your compliance needs in the brief.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
    next: [
      "Do you use cookies?",
    ],
  },
  {
    id: "devops",
    keys: [
      "devops",
      "ci cd",
      "cicd",
      "continuous deployment",
      "pipeline",
      "deployment pipeline",
      "git",
      "version control",
    ],
    answer:
      "Every project gets zero downtime CI/CD pipelines, version control in a private repository and automated deployments, handed over to you at launch.",
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "monitoring",
    keys: [
      "monitoring",
      "error tracking",
      "alerts",
      "logs",
      "logging",
      "observability",
    ],
    answer:
      "We set up monitoring after launch so issues are caught early, often before your users notice anything.",
    next: [
      "What happens after launch?",
    ],
  },
  {
    id: "cloud",
    keys: [
      "aws",
      "amazon web services",
      "oracle cloud",
      "cloud",
      "cloud infrastructure",
      "vercel",
      "digital ocean",
      "google cloud",
      "azure",
    ],
    answer:
      "We deploy on cloud infrastructure like AWS and Oracle Cloud, with Docker for consistent, zero downtime deployments. We pick what fits your budget and scale.",
    next: [
      "Do you offer hosting?",
    ],
  },
  {
    id: "caching",
    keys: [
      "caching",
      "cache",
      "redis",
      "cdn",
      "edge caching",
      "fast loading",
    ],
    answer:
      "We use caching at multiple layers, from Redis on the backend to edge caching for assets, so pages load fast even under heavy traffic.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "hacked-recovery",
    keys: [
      "my site was hacked",
      "website hacked",
      "got hacked",
      "malware",
      "infected site",
      "defaced",
    ],
    answer:
      "Sorry to hear that. We can rebuild your site on a secure foundation, move you to clean infrastructure and put backups and strict headers in place so it does not happen again. Reach out now and we will prioritise it.",
    links: [
      SA_WHATSAPP,
      SA_START,
    ],
  },
  {
    id: "seo",
    keys: [
      "tell me about seo",
      "seo",
      "search engine optimization",
      "search engine",
      "seo services",
      "technical seo",
      "optimize for google",
    ],
    answer:
      "Every launch is audited on PageSpeed Insights before handoff, targeting 90+ Lighthouse scores, with technical SEO, structured data and Core Web Vitals built in. Polrware, our featured build, scores 95+ performance and 100 SEO.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "How long to rank on Google?",
      "Do you guarantee rankings?",
    ],
  },
  {
    id: "rank",
    keys: [
      "rank on google",
      "ranking",
      "first page of google",
      "top of google",
      "get found",
      "appear on google",
      "google search",
      "visibility",
    ],
    answer:
      "We build the technical foundation Google rewards: fast pages, clean structure, structured data, sitemaps and mobile first design. Ranking also depends on your content and competition, and we set you up to win.",
    next: [
      "How long to rank on Google?",
      "Do you guarantee rankings?",
    ],
  },
  {
    id: "rank-time",
    keys: [
      "how long to rank on google",
      "how long does seo take",
      "when will i rank",
      "seo results time",
      "how fast seo",
    ],
    answer:
      "Technical improvements show up as soon as Google recrawls your pages, often within days to weeks. Competitive rankings take longer and depend on content and your market. We set up the foundations so growth compounds.",
    next: [
      "Do you guarantee rankings?",
    ],
  },
  {
    id: "guarantee-rank",
    keys: [
      "do you guarantee rankings",
      "guaranteed ranking",
      "guarantee first page",
      "seo guarantee",
    ],
    answer:
      "No honest studio can guarantee rankings, because Google decides. What we guarantee is the technical work: 90+ Lighthouse as the target, clean indexing and structured data, verified with a before and after audit.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "lighthouse",
    keys: [
      "lighthouse",
      "lighthouse score",
      "pagespeed",
      "page speed insights",
      "psi",
      "performance score",
      "100 score",
    ],
    answer:
      "We target 90+ across Lighthouse categories and audit every launch on PageSpeed Insights before handoff. Polrware scores 95+ performance, 96+ accessibility, 100 best practices and 100 SEO.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Show me your work",
    ],
  },
  {
    id: "cwv",
    keys: [
      "core web vitals",
      "cwv",
      "lcp",
      "cls",
      "inp",
      "web vitals",
    ],
    answer:
      "Core Web Vitals are built in: fast largest content paint, no layout shifts and quick interaction responses. Our Speed & SEO Overhaul targets 90+ Core Web Vitals on existing sites.",
    next: [
      "My site is slow",
    ],
  },
  {
    id: "speed",
    keys: [
      "how fast",
      "load time",
      "loading speed",
      "fast website",
      "speed",
      "performance",
      "under 1 second",
      "slow website",
    ],
    answer:
      "Speed is part of design for us. Our Launch Sprints target under 1 second load times, with compressed assets, edge caching and lean code.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "schema",
    keys: [
      "structured data",
      "schema",
      "json ld",
      "rich results",
      "rich snippets",
    ],
    answer:
      "Yes. We add JSON LD structured data so Google understands your business, products and pages, which helps with rich results.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "sitemap",
    keys: [
      "sitemap",
      "robots txt",
      "search console",
      "google search console",
      "indexing",
      "index my site",
    ],
    answer:
      "Every launch includes a sitemap, robots rules and clean indexing. We can help you connect Google Search Console and submit your site.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "seo-migration",
    keys: [
      "will i lose my google rankings",
      "lose rankings",
      "seo migration",
      "keep my rankings",
      "redirects",
    ],
    answer:
      "Not if it is done properly. We map your old URLs, set up redirects and keep what already ranks, so a redesign lifts your SEO instead of resetting it.",
    next: [
      "Do you redesign websites?",
    ],
  },
  {
    id: "local-seo",
    keys: [
      "local seo",
      "google maps",
      "google business profile",
      "near me",
      "local search",
    ],
    answer:
      "We build pages structured for local search with location details and schema. Optional SEO packages beyond the technical setup are billed separately.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "keywords",
    keys: [
      "keyword research",
      "keywords",
      "seo content",
      "content strategy",
      "seo package",
    ],
    answer:
      "Technical SEO is built into every build. Optional SEO packages, like keyword research and content strategy, are billed separately unless included in your package.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "accessibility",
    keys: [
      "accessibility",
      "accessible",
      "wcag",
      "a11y",
      "screen reader",
      "disabled users",
      "ada",
    ],
    answer:
      "Accessibility is part of our launch audit. We follow WCAG guidelines and target 90+ accessibility scores, so everyone can use your site.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "mobile-friendly",
    keys: [
      "mobile friendly",
      "responsive",
      "works on phone",
      "mobile version",
      "tablet",
      "mobile first",
    ],
    answer:
      "Every site we build is mobile first and fully responsive, tested on phones, tablets and desktops.",
  },
  {
    id: "ai-search",
    keys: [
      "ai search",
      "chatgpt visibility",
      "show up in ai",
      "perplexity",
      "ai overviews",
      "llm seo",
    ],
    answer:
      "Clean structure, structured data and fast, crawlable pages help search engines and AI assistants understand your business. We build all of that in.",
    next: [
      "Tell me about SEO",
    ],
  },
  {
    id: "images",
    keys: [
      "image optimization",
      "images slow",
      "optimize images",
      "webp",
      "compress images",
    ],
    answer:
      "We compress and convert images to modern formats like WebP and size them correctly, one of the biggest wins for load time.",
  },
  {
    id: "pricing",
    keys: [
      "how much does it cost",
      "price",
      "pricing",
      "cost",
      "how much",
      "budget",
      "quote",
      "estimate",
      "rates",
      "fees",
      "charges",
      "price list",
    ],
    answer:
      "Every project is quoted individually, based on scope. Send a short brief and you get an exact quote within 24 hours, with no surprises.",
    links: [
      SA_START,
    ],
    next: [
      "How do payments work?",
      "What is included?",
    ],
  },
  {
    id: "price-website",
    keys: [
      "how much does a website cost",
      "website price",
      "website cost",
      "cost of a website",
      "price for website",
    ],
    answer:
      "Websites are quoted individually, based on pages and features. A short brief gets you an exact number within 24 hours.",
    links: [
      SA_START,
    ],
    next: [
      "What is included?",
    ],
  },
  {
    id: "price-landing",
    keys: [
      "how much does a landing page cost",
      "landing page price",
      "landing page cost",
    ],
    answer:
      "Landing pages are quoted individually, based on design and integrations. Send a brief for an exact number.",
    links: [
      SA_START,
    ],
    next: [
      "How long does a landing page take?",
    ],
  },
  {
    id: "price-ecom",
    keys: [
      "how much does an online store cost",
      "price for an online store",
      "online store cost",
      "cost of an online store",
      "ecommerce price",
      "ecommerce cost",
      "online store price",
      "shop cost",
    ],
    answer:
      "Storefronts are quoted individually, based on products, payments and custom features like product builders. Send a brief for an exact quote.",
    links: [
      SA_START,
    ],
    next: [
      "Do you integrate payments?",
    ],
  },
  {
    id: "price-webapp",
    keys: [
      "how much does a web app cost",
      "web app price",
      "app cost",
      "platform cost",
      "saas cost",
      "software cost",
    ],
    answer:
      "Full product builds are quoted custom, based on features, integrations and scale. Send a brief for an exact quote.",
    links: [
      SA_START,
    ],
    next: [
      "How long does a web app take?",
    ],
  },
  {
    id: "price-mobile",
    keys: [
      "how much does an app cost",
      "mobile app price",
      "mobile app cost",
      "ios app cost",
      "android app cost",
    ],
    answer:
      "Mobile apps are quoted custom based on screens, features and backend needs. Share your idea in a brief and you get a clear estimate.",
    links: [
      SA_START,
    ],
  },
  {
    id: "price-redesign",
    keys: [
      "how much does a redesign cost",
      "redesign price",
      "redesign cost",
    ],
    answer:
      "Redesigns are quoted like new builds, based on pages and features. Send your current site link in the brief.",
    links: [
      SA_START,
    ],
  },
  {
    id: "price-seo",
    keys: [
      "speed overhaul price",
      "seo overhaul cost",
      "optimization cost",
      "how much for seo",
    ],
    answer:
      "The Speed & SEO Overhaul is quoted based on your current site. Send the link in a brief and we will price it quickly.",
    links: [
      SA_START,
    ],
  },
  {
    id: "included",
    keys: [
      "what is included in the price",
      "whats included",
      "included",
      "what do i get",
      "deliverables",
      "package",
    ],
    answer:
      "Design, development, testing, SEO setup, speed optimization, deployment, SSL, backups, documentation and full code handover. Domain, hosting, paid APIs and optional SEO packages are billed separately unless included.",
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "hidden-fees",
    keys: [
      "hidden fees",
      "hidden costs",
      "extra charges",
      "surprise costs",
      "additional costs",
    ],
    answer:
      "No hidden fees. Your quote lists everything. The only separate costs are third party ones you will see upfront: domain, hosting, paid APIs and optional SEO packages.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "expensive",
    keys: [
      "too expensive",
      "expensive",
      "cant afford",
      "over my budget",
      "costly",
      "out of budget",
    ],
    answer:
      "Totally understand. Tell us what you have in mind in the brief and we will suggest a scope that fits, starting with what matters most and leaving room to grow later.",
    links: [
      SA_START,
    ],
    next: [
      "Can I start small?",
    ],
  },
  {
    id: "start-small",
    keys: [
      "can i start small",
      "start small",
      "phase",
      "phases",
      "smaller version",
      "basic version",
      "step by step",
    ],
    answer:
      "Yes, and we often recommend it. Launch a solid first version, then add features in phases as your business grows, without rebuilding.",
    links: [
      SA_START,
    ],
  },
  {
    id: "cheap",
    keys: [
      "cheap",
      "cheapest",
      "low cost",
      "affordable",
      "budget website",
      "free website",
    ],
    answer:
      "We are not the cheapest, and we do not try to be. What you get is a site built properly the first time, so you never pay twice. Send a brief and we will quote a scope that fits.",
    links: [
      SA_START,
    ],
    next: [
      "Why not use Wix?",
    ],
  },
  {
    id: "discount",
    keys: [
      "discount",
      "offer",
      "coupon",
      "promo",
      "deal",
      "negotiate",
      "lower price",
    ],
    answer:
      "We do not run discount codes. Instead we scope the project to fit your budget honestly, so you only pay for what moves your business.",
    links: [
      SA_START,
    ],
  },
  {
    id: "monthly",
    keys: [
      "monthly fee",
      "subscription",
      "retainer",
      "monthly cost",
      "ongoing cost",
      "recurring",
    ],
    answer:
      "Our builds are one time projects, and you own everything after. Ongoing costs are just your hosting and domain, plus optional support or improvements if you want them.",
    next: [
      "What happens after launch?",
    ],
  },
  {
    id: "currency",
    keys: [
      "currency",
      "usd",
      "dollars",
      "bdt",
      "taka",
      "euro",
      "pounds",
    ],
    answer:
      "Our ranges are shown in US dollars. Your quote confirms the currency and payment details.",
    next: [
      "How do payments work?",
    ],
  },
  {
    id: "payment-methods",
    keys: [
      "payment methods",
      "how can i pay",
      "bank transfer",
      "pay by card",
      "wise",
      "payoneer",
      "crypto",
    ],
    answer:
      "Payment details are confirmed in your quote. Ask on a call or by email if you have a preferred method.",
    links: [
      SA_EMAIL,
    ],
    next: [
      "How do payments work?",
    ],
  },
  {
    id: "roi",
    keys: [
      "roi",
      "worth it",
      "return on investment",
      "is it worth",
      "value",
    ],
    answer:
      "A website that loads fast, earns trust and turns visitors into quote requests pays for itself. Our job is to make every visitor count.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Show me your work",
    ],
  },
  {
    id: "payment",
    keys: [
      "how do payments work",
      "payment",
      "payment terms",
      "pay",
      "advance",
      "deposit",
      "upfront",
      "milestone",
      "milestones",
    ],
    answer:
      "We start with a 50% advance before development begins. The rest is settled at launch, and then every credential and key is handed to you.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
    next: [
      "What is your refund policy?",
      "Do I own the code?",
    ],
  },
  {
    id: "refund",
    keys: [
      "what is your refund policy",
      "refund",
      "refund policy",
      "money back",
      "cancel",
      "cancellation",
      "cancel project",
    ],
    answer:
      "If you cancel within the first two days after project confirmation, you get a full refund. After that the advance is nonrefundable and completed work up to cancellation is billed.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
    next: [
      "How do payments work?",
    ],
  },
  {
    id: "contract",
    keys: [
      "contract",
      "agreement",
      "terms",
      "terms and conditions",
      "legal",
    ],
    answer:
      "Our legal page covers the terms, refunds, privacy, ownership and copyright, all under Bangladeshi law. Your quote confirms the specifics for your project.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "nda",
    keys: [
      "nda",
      "sign an nda",
      "non disclosure",
      "confidential",
      "confidentiality",
      "keep my idea secret",
      "private idea",
    ],
    answer:
      "Your ideas are safe with us. Project correspondence is never shared outside the team. If you need a formal NDA, mention it in your brief and we will sort it before details are shared.",
    links: [
      SA_START,
    ],
  },
  {
    id: "credit",
    keys: [
      "footer credit",
      "white label",
      "remove your name",
      "studio credit",
      "designed by",
    ],
    answer:
      "By default we may add a subtle studio credit in the footer. If you need a white label agreement, just ask and it is removed.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "invoice",
    keys: [
      "invoice",
      "receipt",
      "billing",
      "tax invoice",
    ],
    answer:
      "You receive invoices for each payment milestone. Client records and invoices are stored only for billing and never shared outside the team.",
  },
  {
    id: "timeline",
    keys: [
      "how long does it take",
      "how long",
      "timeline",
      "timeframe",
      "duration",
      "turnaround",
      "delivery time",
      "when will it be ready",
    ],
    answer:
      "A Launch Sprint (marketing site, MVP or storefront) takes 2 to 4 weeks. A Full Product Build takes 4 to 10 weeks. A Speed & SEO Overhaul takes 1 to 2 weeks. You get a live staging URL in week one.",
    links: [
      SA_START,
    ],
    next: [
      "What is your process?",
      "Can you do it faster?",
    ],
  },
  {
    id: "time-website",
    keys: [
      "how long does a website take",
      "website timeline",
      "website time",
    ],
    answer:
      "Most business websites take 2 to 4 weeks through our Launch Sprint, with a live staging link in week one.",
    links: [
      SA_START,
    ],
  },
  {
    id: "time-landing",
    keys: [
      "how long does a landing page take",
      "landing page timeline",
    ],
    answer:
      "A landing page usually ships in 1 to 2 weeks.",
    links: [
      SA_START,
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "time-webapp",
    keys: [
      "how long does a web app take",
      "web app timeline",
      "platform timeline",
      "how long does an mvp take",
      "mvp timeline",
    ],
    answer:
      "Full product builds and MVPs usually take 4 to 10 weeks depending on features. We agree milestones upfront so you always know where things stand.",
    links: [
      SA_START,
    ],
  },
  {
    id: "time-mobile",
    keys: [
      "how long does an app take",
      "mobile app timeline",
      "app development time",
    ],
    answer:
      "Mobile apps usually fall in our 4 to 10 week Full Product Build range, depending on screens and backend features.",
    links: [
      SA_START,
    ],
  },
  {
    id: "rush",
    keys: [
      "can you do it faster",
      "urgent",
      "urgently",
      "asap",
      "rush",
      "deadline",
      "quick",
      "fast delivery",
      "need it this week",
      "emergency",
    ],
    answer:
      "We can move fast. Our quickest option is ASAP (1 to 2 weeks) for focused scopes. Tell us your deadline in the brief and we will be straight with you about what is possible.",
    links: [
      SA_START,
    ],
  },
  {
    id: "staging",
    keys: [
      "staging",
      "staging url",
      "preview link",
      "see progress",
      "progress updates",
      "demo link",
      "test link",
    ],
    answer:
      "You get a live staging URL in week one, so you can watch real progress anytime instead of waiting for a big reveal.",
    next: [
      "What is your process?",
    ],
  },
  {
    id: "delays",
    keys: [
      "delays",
      "late",
      "what if you miss the deadline",
      "behind schedule",
      "delay",
    ],
    answer:
      "We agree milestones upfront and you can check the live staging site anytime, so there are no surprises. If anything changes, you hear it from us first.",
    next: [
      "How do we communicate?",
    ],
  },
  {
    id: "start-date",
    keys: [
      "when can you start",
      "availability",
      "are you available",
      "next slot",
      "how soon can you start",
      "capacity",
    ],
    answer:
      "Send a brief and we will confirm a start date. A planning session takes place two days before kickoff.",
    links: [
      SA_START,
    ],
  },
  {
    id: "process",
    keys: [
      "what is your process",
      "process",
      "how do you work",
      "steps",
      "workflow",
      "how does it work",
      "methodology",
      "stages",
    ],
    answer:
      "Four steps. Discover (days 1 to 2): goals, users and scope. Design (days 3 to 6): structure and visuals. Build (week 1 onward): live staging you can check anytime. Grow: launch, monitoring, backups and optimization.",
    next: [
      "How long does it take?",
      "What do you need from me?",
    ],
  },
  {
    id: "discover",
    keys: [
      "discover",
      "discovery",
      "discovery phase",
      "planning",
      "planning session",
      "kickoff",
      "first step",
    ],
    answer:
      "Discovery runs days 1 to 2: we map your goals, users and scope. A planning session takes place two days before kickoff so everyone starts aligned.",
    next: [
      "What do you need from me?",
    ],
  },
  {
    id: "design-phase",
    keys: [
      "design phase",
      "mockups",
      "when do i see designs",
      "design review",
    ],
    answer:
      "Design runs days 3 to 6: structure first, then visuals. You review and give feedback before we build.",
    next: [
      "Can I request changes?",
    ],
  },
  {
    id: "build-phase",
    keys: [
      "build phase",
      "development phase",
      "coding",
      "development",
    ],
    answer:
      "Build starts in week one with a live staging URL, so you see real progress as it happens.",
  },
  {
    id: "grow-phase",
    keys: [
      "grow phase",
      "after launch phase",
      "growth",
      "optimization",
    ],
    answer:
      "After launch we keep going: monitoring, backups, performance tuning and improvements based on real data.",
    next: [
      "What happens after launch?",
    ],
  },
  {
    id: "need-from-me",
    keys: [
      "what do you need from me",
      "what do i need to provide",
      "requirements",
      "what to prepare",
      "content needed",
      "materials",
      "assets",
    ],
    answer:
      "Just your goals, any brand assets you have (logo, colours, photos), content or product details, and access to existing domains or hosting. Do not worry if you are missing pieces, we will guide you.",
    links: [
      SA_START,
    ],
  },
  {
    id: "brief",
    keys: [
      "brief",
      "project brief",
      "questionnaire",
      "form",
      "start form",
      "how to start",
    ],
    answer:
      "The project brief takes about two minutes: project type, timeline and a few details. You get a clear plan and quote back.",
    links: [
      SA_START,
    ],
  },
  {
    id: "revisions",
    keys: [
      "can i request changes",
      "revisions",
      "changes",
      "feedback",
      "edits",
      "modifications",
      "what if i dont like it",
      "dont like the design",
    ],
    answer:
      "Yes. You review designs before we build and can check staging anytime. Feedback is part of the process, and we iterate until it feels right within the agreed scope.",
    next: [
      "What is your process?",
    ],
  },
  {
    id: "testing",
    keys: [
      "how do you test before launch",
      "testing",
      "qa",
      "quality assurance",
      "bugs",
      "bug testing",
      "browser testing",
    ],
    answer:
      "Every build is tested across devices and browsers, and audited on PageSpeed Insights for speed, accessibility and SEO before handoff.",
  },
  {
    id: "launch",
    keys: [
      "launch",
      "go live",
      "launch day",
      "publish",
      "deploy",
      "going live",
    ],
    answer:
      "On launch day we deploy to production with zero downtime, connect your domain, verify SSL and run a final audit. Then we hand over everything.",
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "comms",
    keys: [
      "how do we communicate",
      "communication",
      "slack",
      "whatsapp updates",
      "response time",
      "how fast do you reply",
      "updates",
      "project manager",
      "account manager",
    ],
    answer:
      "You talk directly to the engineers building your product over Slack or WhatsApp, with replies within 24 hours. No account managers in between.",
    links: [
      SA_CALL,
    ],
    next: [
      "What are your working hours?",
    ],
  },
  {
    id: "meetings",
    keys: [
      "meeting",
      "meetings",
      "google meet",
      "zoom",
      "video call",
      "call format",
      "async",
    ],
    answer:
      "Calls run on Google Meet or Zoom, or we can keep things async over email if you prefer.",
    links: [
      SA_CALL,
    ],
    next: [
      "What are your working hours?",
    ],
  },
  {
    id: "non-technical",
    keys: [
      "not technical",
      "non technical",
      "i dont understand tech",
      "no tech knowledge",
      "beginner",
      "first time",
    ],
    answer:
      "That is completely fine, most of our clients are not technical. We explain everything in plain language and handle all the technical work for you.",
    links: [
      SA_START,
    ],
    next: [
      "What do you need from me?",
    ],
  },
  {
    id: "ownership",
    keys: [
      "do i own the code",
      "own",
      "ownership",
      "source code",
      "repository",
      "repo",
      "ip",
      "intellectual property",
      "lock in",
      "who owns",
    ],
    answer:
      "You own everything. At launch you get the private repository, clean documentation, full IP and every admin credential. Zero lock in.",
    next: [
      "What happens after launch?",
    ],
  },
  {
    id: "handover",
    keys: [
      "handover",
      "hand over",
      "credentials",
      "admin access",
      "keys",
      "project closure",
      "delivery",
    ],
    answer:
      "Once deployed and settled in full, all admin credentials, API keys and repository access are delivered to you, and our copies are retired.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "documentation",
    keys: [
      "documentation",
      "docs",
      "technical docs",
      "readme",
      "instructions",
    ],
    answer:
      "Every project is handed over with clean documentation, so any developer can pick it up later.",
  },
  {
    id: "leave",
    keys: [
      "what if you disappear",
      "what if you close",
      "switch developer",
      "another developer",
      "change developer later",
    ],
    answer:
      "You are never stuck. You own the repository, documentation and every credential, so any developer can continue the work.",
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "support",
    keys: [
      "what happens after launch",
      "after launch",
      "support",
      "maintenance",
      "maintain",
      "ongoing support",
      "post launch",
      "aftercare",
    ],
    answer:
      "We stay with you after launch: monitoring, backups, performance tuning and improvements based on real data. Reach out whenever you need changes.",
    links: [
      SA_WHATSAPP,
    ],
    next: [
      "How do we communicate?",
    ],
  },
  {
    id: "updates-later",
    keys: [
      "update my site later",
      "future changes",
      "small changes",
      "change text later",
      "add pages later",
    ],
    answer:
      "Small updates are easy: message us anytime. If you have an admin area, your team can make content changes yourselves.",
    links: [
      SA_WHATSAPP,
    ],
  },
  {
    id: "bug-after",
    keys: [
      "bug after launch",
      "something broke",
      "site not working",
      "issue after launch",
      "problem with my site",
    ],
    answer:
      "Message us right away on WhatsApp or email and we will look into it. Monitoring often catches issues before you notice them.",
    links: [
      SA_WHATSAPP,
      SA_EMAIL,
    ],
  },
  {
    id: "training",
    keys: [
      "training",
      "teach me",
      "show me how to use",
      "walkthrough",
      "tutorial",
    ],
    answer:
      "We walk you through your admin area and handover documentation at launch, so you are confident running things.",
  },
  {
    id: "tech",
    keys: [
      "what tech do you use",
      "tech",
      "stack",
      "tech stack",
      "technology",
      "technologies",
      "tools",
      "languages",
      "frameworks",
    ],
    answer:
      "Our usual stack: React 19, TypeScript, Vite and Tailwind on the frontend; Django or Node.js with PostgreSQL, MySQL, MongoDB and Redis on the backend; Docker on AWS or Oracle Cloud; React Native for mobile.",
    next: [
      "Tell me about security",
      "Show me your work",
    ],
  },
  {
    id: "react",
    keys: [
      "react",
      "reactjs",
      "react 19",
      "frontend",
      "front end",
    ],
    answer:
      "React 19 with TypeScript is our frontend default, built with Vite for fast loads and smooth interactions.",
    next: [
      "What tech do you use?",
    ],
  },
  {
    id: "typescript",
    keys: [
      "typescript",
      "javascript",
      "js",
      "ts",
    ],
    answer:
      "We write TypeScript for safer, more maintainable code that is easier to hand over.",
  },
  {
    id: "tailwind",
    keys: [
      "tailwind",
      "css",
      "styling",
    ],
    answer:
      "We style with Tailwind CSS and modern CSS for lean, fast pages.",
  },
  {
    id: "django",
    keys: [
      "django",
      "python",
      "python backend",
    ],
    answer:
      "Django is one of our backend choices: secure by default and great for data heavy products.",
    next: [
      "Tell me about system design",
    ],
  },
  {
    id: "node",
    keys: [
      "node",
      "nodejs",
      "node js",
      "express",
      "backend javascript",
    ],
    answer:
      "Node.js is our other backend choice, great for real time features and APIs.",
  },
  {
    id: "postgres",
    keys: [
      "postgres",
      "postgresql",
      "mysql",
      "mongodb",
      "mongo",
      "sql",
      "nosql",
    ],
    answer:
      "We work with PostgreSQL, MySQL and MongoDB, and choose based on how your data is shaped.",
    next: [
      "Tell me about databases",
    ],
  },
  {
    id: "docker",
    keys: [
      "docker",
      "containers",
      "kubernetes",
      "containerized",
    ],
    answer:
      "We containerise with Docker for consistent, zero downtime deployments.",
  },
  {
    id: "nextjs",
    keys: [
      "nextjs",
      "next js",
      "vue",
      "angular",
      "svelte",
      "laravel",
      "php",
      "flutter",
      "swift",
      "kotlin",
    ],
    answer:
      "We pick the right tool for each project. Our usual stack is React, TypeScript, Django or Node.js and React Native, but tell us if you have a specific requirement.",
    next: [
      "What tech do you use?",
    ],
  },
  {
    id: "work",
    keys: [
      "show me your work",
      "portfolio",
      "work",
      "projects",
      "examples",
      "previous work",
      "past projects",
      "samples",
      "show me",
    ],
    answer:
      "Have a look at Polrware, a winter outerwear store with interactive product views and an outfit builder; Drydown, a fragrance diary with instant search across 24,000+ scents; and piven llya, a video editor's portfolio that streams every clip from Google Drive. All three have previews on our projects page.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Tell me about Polrware",
      "Tell me about Drydown",
      "Tell me about piven llya",
    ],
  },
  {
    id: "polrware",
    keys: [
      "tell me about polrware",
      "polrware",
      "winter store",
      "outerwear",
    ],
    answer:
      "Polrware is a winter outerwear storefront built for deep cold, with interactive product views and a custom outfit builder. It scores 95+ performance, 96+ accessibility, 100 best practices and 100 SEO.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "drydown",
    keys: [
      "tell me about drydown",
      "drydown",
      "fragrance diary",
      "perfume app",
    ],
    answer:
      "Drydown is a private fragrance diary: log what you wear, rate how long it lasts and keep your collection in one place, with instant search across 24,000+ fragrances.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Do you build web apps?",
    ],
  },
  {
    id: "pivenllya",
    keys: [
      "tell me about piven llya",
      "piven llya",
      "pivenllya",
      "pllya",
      "mansib",
      "video editor portfolio",
      "video portfolio",
    ],
    answer:
      "piven llya is the portfolio of Mansib, a solo video editor. His name is a live WebGL ASCII shader with his own footage inside the letters, and all 141 clips stream straight from his Google Drive, so new work goes live the moment it lands in the folder. It runs on a custom Node server with zero dependencies.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "How do I start?",
    ],
  },
  {
    id: "live-preview",
    keys: [
      "live preview",
      "can i see it live",
      "demo",
      "try it",
    ],
    answer:
      "Yes. Our projects page has live previews, desktop and mobile, so you can try the work yourself.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
  },
  {
    id: "contact",
    keys: [
      "contact",
      "get in touch",
      "reach you",
      "contact details",
      "how to contact",
      "reach out",
    ],
    answer:
      "Happy to connect you. Email hello@anqariondevs.com, message us on WhatsApp, or book a call.",
    links: [
      SA_CALL,
      SA_WHATSAPP,
      SA_EMAIL,
    ],
  },
  {
    id: "human",
    keys: [
      "talk to a human",
      "human",
      "real person",
      "speak to someone",
      "agent",
      "representative",
      "talk to someone",
      "live chat",
      "person",
    ],
    answer:
      "Of course. Message us on WhatsApp for the fastest reply, email hello@anqariondevs.com, or book a call with an engineer.",
    links: [
      SA_WHATSAPP,
      SA_EMAIL,
      SA_CALL,
    ],
  },
  {
    id: "email",
    keys: [
      "email",
      "email address",
      "mail",
      "send email",
    ],
    answer:
      "Our email is hello@anqariondevs.com. We reply within 24 hours.",
    links: [
      SA_EMAIL,
    ],
  },
  {
    id: "whatsapp",
    keys: [
      "whatsapp",
      "phone",
      "phone number",
      "call you",
      "number",
      "mobile number",
      "text you",
    ],
    answer:
      "You can reach us on WhatsApp at +880 1982 607414. It is the fastest way to get a reply.",
    links: [
      SA_WHATSAPP,
    ],
  },
  {
    id: "call",
    keys: [
      "book a call",
      "call",
      "schedule a call",
      "book a meeting",
      "consultation",
      "free consultation",
      "discovery call",
      "talk on a call",
    ],
    answer:
      "Book a call through our start page. Slots run 10:00 to 12:00, 14:00 to 17:00 and 19:00 to 22:00 (GMT+6), on Google Meet or Zoom.",
    links: [
      SA_CALL,
    ],
  },
  {
    id: "social",
    keys: [
      "instagram",
      "linkedin",
      "github",
      "social media",
      "socials",
      "follow you",
    ],
    answer:
      "You can find Anqarion on LinkedIn (linkedin.com/company/anqarion), Instagram (@anqarion.labs) and GitHub (github.com/anqarions). Links are in the site footer.",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/anqarion/" },
      { label: "Instagram", href: "https://www.instagram.com/anqarion.labs/" },
      { label: "GitHub", href: "https://github.com/anqarions" },
    ],
  },
  {
    id: "start",
    keys: [
      "i want to start a project",
      "start a project",
      "how do i start",
      "start",
      "begin",
      "hire you",
      "get started",
      "work with you",
      "lets go",
      "interested",
      "sign up",
      "lets do it",
      "ready to start",
    ],
    answer:
      "Great. The quickest way is a short project brief. It takes about two minutes and you get a clear plan and quote back.",
    links: [
      SA_START,
      SA_CALL,
    ],
  },
  {
    id: "careers",
    keys: [
      "jobs",
      "careers",
      "hiring",
      "work for you",
      "internship",
      "vacancy",
      "join your team",
      "apply",
    ],
    answer:
      "We are not advertising open roles right now, but you are welcome to send your portfolio to hello@anqariondevs.com.",
    links: [
      SA_EMAIL,
    ],
  },
  {
    id: "partnership",
    keys: [
      "partnership",
      "partner",
      "collaborate",
      "white label partner",
      "outsourcing",
      "agency partnership",
      "refer clients",
      "referral",
    ],
    answer:
      "We are open to the right partnerships. Email hello@anqariondevs.com with what you have in mind.",
    links: [
      SA_EMAIL,
    ],
  },
  {
    id: "why-not-wix",
    keys: [
      "why not use wix",
      "why not wix",
      "why not squarespace",
      "why not a template",
      "diy website",
      "build it myself",
    ],
    answer:
      "Builders are fine for a quick start, but they cap your speed, security and SEO, and you never own the code. We build custom so you get sub second loads, strict security and a site you fully own.",
    next: [
      "How do I start?",
    ],
  },
  {
    id: "have-site",
    keys: [
      "i already have a website",
      "already have a site",
      "existing website",
      "current website",
    ],
    answer:
      "Great, that gives us a head start. We can redesign it, or run a 1 to 2 week Speed & SEO Overhaul to make it faster and rank better.",
    links: [
      SA_START,
    ],
    next: [
      "My site is slow",
    ],
  },
  {
    id: "have-dev",
    keys: [
      "i have a developer",
      "already have a developer",
      "in house team",
      "my developer",
    ],
    answer:
      "We can work alongside your developer, handle a specific part like system design or performance, or deliver a full build they can maintain using our documentation.",
    links: [
      SA_CALL,
    ],
  },
  {
    id: "think",
    keys: [
      "let me think",
      "need to think",
      "not sure",
      "maybe",
      "ill think about it",
      "considering",
      "undecided",
    ],
    answer:
      "Take your time. If it helps, a short call costs nothing and you will leave with a clear plan either way.",
    links: [
      SA_CALL,
    ],
  },
  {
    id: "compare",
    keys: [
      "comparing agencies",
      "other quotes",
      "shopping around",
      "comparing studios",
      "cheaper elsewhere",
    ],
    answer:
      "Smart move. When you compare, check three things: do you own the code, is security designed in, and will they show you real speed scores? We say yes to all three.",
    links: [
      { label: "View projects", to: "/projects" },
    ],
    next: [
      "Do I own the code?",
    ],
  },
  {
    id: "guarantee",
    keys: [
      "guarantee",
      "warranty",
      "what if it fails",
      "satisfaction guarantee",
      "promise",
    ],
    answer:
      "You get milestone payments, a two day full refund window after confirmation, a live staging URL from week one and full ownership at the end. You see everything before you pay in full.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "time-poor",
    keys: [
      "no time",
      "im busy",
      "dont have time",
      "too busy",
    ],
    answer:
      "That is exactly why clients hire us. We handle the heavy lifting and only need you for key decisions and quick feedback.",
    links: [
      SA_START,
    ],
  },
  {
    id: "privacy",
    keys: [
      "do you use cookies",
      "cookie",
      "cookies",
      "tracking",
      "privacy",
      "privacy policy",
      "personal data",
      "my information",
    ],
    answer:
      "We do not add tracking or marketing cookies unless you ask for them, and client records are never shared outside the team.",
    links: [
      { label: "Read the terms", to: "/legal" },
    ],
  },
  {
    id: "chat-saved",
    keys: [
      "is this chat saved",
      "chat history",
      "do you save this",
      "is this private",
      "who sees this chat",
      "clear chat",
      "delete chat",
    ],
    answer:
      "This chat is saved only in your own browser so you can pick up where you left off. Nothing is sent to us. Use the reset button at the top to clear it anytime.",
  },
  {
    id: "feedback",
    keys: [
      "feedback",
      "suggestion",
      "improve this bot",
      "report a problem",
    ],
    answer:
      "Thank you. Send any feedback to hello@anqariondevs.com, we read everything.",
    links: [
      SA_EMAIL,
    ],
  },
];

/* ---------- SiteAssistant ---------- */

/**
 * Scripted site assistant. No LLM, no API, no network: free text is matched
 * against a fixed Anqariondevs knowledge base, so it can only ever talk about the
 * studio and can never make anything up. Edit the KB array above to change what it knows.
 */
type SaKb = { KB: SaEntry[]; SA_SUGGEST: string[]; SA_FALLBACK: { text: string; links: SaLink[] } };
type SaMsg = { from: "bot" | "user"; text: string; links?: SaLink[] };

const SA_STORE = "nnd-assistant-v2";
const SA_MAX_MS = 560;
const SA_GREETING: SaMsg = {
  from: "bot",
  text: "Hey! I'm the Anqariondevs assistant. Ask me anything about building, securing or growing your business online.",
};
const SA_DEFAULT_SUGGEST = ["What do you build?", "Show me your work", "How long does it take?", "Tell me about security"];
const SA_SMALL_TALK = new Set(["greet", "ok", "yes", "no", "thanks", "lol", "compliment", "sorry", "test", "bye", "how-are-you"]);
const SA_STOP = new Set("a an the and or but is are am was were be been do does did can could would should will i me my we our you your it its this that to of in on for with at by from as about how what when where why which who much many any some please hi hey just want need like know tell".split(" "));

const saNorm = (t: string) => t.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9$+\s]/g, " ").replace(/\s+/g, " ").trim();
const saStem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);

function saNear(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

type SaIndexed = { entry: SaEntry; phrases: string[]; words: Array<[string, string]> };
let saKb: Promise<SaKb> | null = null;
let saIndex: { items: SaIndexed[]; df: Map<string, number> } | null = null;
const saLoad = () => (saKb ??= Promise.resolve({ KB, SA_SUGGEST, SA_FALLBACK }));

function saBuild(kb: SaKb) {
  if (saIndex) return saIndex;
  const df = new Map<string, number>();
  const items = kb.KB.map((entry) => {
    const phrases: string[] = [];
    const words = new Map<string, string>();
    for (const key of entry.keys) {
      const k = saNorm(key);
      if (k.includes(" ")) phrases.push(k);
      else if (k) words.set(saStem(k), k);
    }
    words.forEach((_, w) => df.set(w, (df.get(w) ?? 0) + 1));
    return { entry, phrases, words: [...words] };
  });
  saIndex = { items, df };
  return saIndex;
}

function saMatch(kb: SaKb, input: string): SaEntry | null {
  const { items, df } = saBuild(kb);
  const norm = saNorm(input);
  const text = ` ${norm} `;
  const all = norm.split(" ").filter(Boolean);
  const raw = all.filter((w) => !SA_STOP.has(w));
  const words = raw.map(saStem);
  const scan = words.length ? words : all.map(saStem);
  const fuzzy = raw.length ? raw : all;
  let best: SaEntry | null = null;
  let bestScore = 0;
  for (const { entry, phrases, words: keys } of items) {
    let score = 0;
    for (const p of phrases) {
      if (text.includes(` ${p} `)) score += 3 + 2 * p.split(" ").length + (p === norm ? 6 : 0);
    }
    for (const [k, full] of keys) {
      const weight = 3 / Math.sqrt(df.get(k) ?? 1);
      if (scan.includes(k)) score += weight + (full === norm ? 4 : 0);
      else if (full.length >= 5 && fuzzy.some((w) => w.length >= 4 && saNear(w, full))) score += weight * 0.7;
    }
    if (all.length > 3 && SA_SMALL_TALK.has(entry.id)) score *= 0.4;
    if (score > bestScore) { best = entry; bestScore = score; }
  }
  return bestScore >= 1.6 ? best : null;
}

function saRestore(): { msgs: SaMsg[]; suggest: string[] } | null {
  try {
    const raw = localStorage.getItem(SA_STORE);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.msgs) || !data.msgs.length) return null;
    return { msgs: data.msgs.slice(-80), suggest: Array.isArray(data.suggest) ? data.suggest : SA_DEFAULT_SUGGEST };
  } catch { return null; }
}

/** Last "Ask KodaAi" request already answered; module scope so a remount never reopens the chat. */
let saAskHandled = 0;

export default function SiteAssistant({ onNavigate, askSignal = 0 }: { onNavigate: (to: string) => void; askSignal?: number }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [saved] = useState(saRestore);
  const [msgs, setMsgs] = useState<SaMsg[]>(() => saved?.msgs ?? [SA_GREETING]);
  const [suggest, setSuggest] = useState<string[]>(() => saved?.suggest ?? SA_DEFAULT_SUGGEST);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(0);
  const [unread, setUnread] = useState(false);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    try { localStorage.setItem(SA_STORE, JSON.stringify({ msgs: msgs.slice(-80), suggest })); } catch { /* storage blocked */ }
  }, [msgs, suggest]);
  useEffect(() => { if (open) saLoad(); }, [open]);
  // Preload the knowledge base when the browser is idle, so the first answer never waits on the network
  useEffect(() => {
    const warm = () => { saLoad().then(saBuild).catch(() => { saKb = null; }); };
    let t = 0;
    let idleId = 0;
    const later = () => {
      t = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(warm, { timeout: 4000 });
        else warm();
      }, 3500);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      window.removeEventListener("load", later);
      window.clearTimeout(t);
      if (idleId) window.cancelIdleCallback(idleId);
    };
  }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, typing, open]);
  useEffect(() => { if (open && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus(); }, [open]);

  // One playful nudge per session, a few seconds after landing
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("sa-teased") === "1"; } catch { /* storage blocked */ }
    if (seen) return;
    const show = window.setTimeout(() => {
      setTeaser(true);
      try { sessionStorage.setItem("sa-teased", "1"); } catch { /* storage blocked */ }
    }, 4000);
    const hide = window.setTimeout(() => setTeaser(false), 11000);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, []);

  const openPanel = () => { setTeaser(false); setUnread(false); setClosing(false); setOpen(true); };
  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => { setOpen(false); setClosing(false); }, 220);
    toggleRef.current?.focus();
  }, []);
  useEffect(() => {
    if (askSignal > saAskHandled) { saAskHandled = askSignal; openPanel(); }
  }, [askSignal]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const ask = (q: string) => {
    const text = q.trim().slice(0, 300);
    if (!text || typing) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setDraft("");
    setSuggest([]);
    setTyping(true);
    setSent((n) => n + 1);
    const started = Date.now();
    saLoad().then((kb) => {
      const hit = saMatch(kb, text);
      // Total reply time (load + match + typing feel) is capped under 600ms
      const wait = Math.max(0, Math.min(SA_MAX_MS, 260 + (hit?.answer.length ?? 80)) - (Date.now() - started));
      timer.current = window.setTimeout(() => {
        setTyping(false);
        if (hit) {
          setMsgs((m) => [...m, { from: "bot", text: hit.answer, links: hit.links }]);
          setSuggest(hit.next?.length ? hit.next : kb.SA_SUGGEST.filter((s) => s !== text));
        } else {
          setMsgs((m) => [...m, { from: "bot", ...kb.SA_FALLBACK }]);
          setSuggest(kb.SA_SUGGEST);
        }
        if (!open) setUnread(true);
      }, wait);
    }).catch(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: "bot", text: "I could not load my answers just now. Please refresh, or reach us on WhatsApp or by email." }]);
    });
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    setTyping(false);
    setMsgs([SA_GREETING]);
    setSuggest(SA_DEFAULT_SUGGEST);
    inputRef.current?.focus();
  };

  const go = (l: SaLink) => {
    if (l.to) { onNavigate(l.to); close(); }
  };

  const lastBot = msgs.reduce((acc, m, i) => (m.from === "bot" ? i : acc), 0);

  return (
    <div className={`sa${open ? " is-open" : ""}`}>
      {open && (
        <section className={`sa-panel${closing ? " is-closing" : ""}`} role="dialog" aria-label="Anqariondevs assistant">
          <header className="sa-head">
            <img className="sa-logo" key={lastBot} src="/images/brand/anqarion-logo-black.png?v=2" alt="Anqarion" width="26" height="24" />
            <strong className="sa-title">Ask Anqariondevs</strong>
            {msgs.length > 1 && (
              <button type="button" className="sa-close sa-reset" onClick={reset} aria-label="Clear chat" title="Clear chat"><ArrowCounterClockwiseIcon weight="bold" /></button>
            )}
            <button type="button" className="sa-close" onClick={close} aria-label="Close assistant"><XIcon weight="bold" /></button>
          </header>

          <div className="sa-log" ref={logRef} aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`sa-row is-${m.from}`}>
                {m.from === "bot" && (
                  <span className={`sa-mini${msgs[i + 1]?.from === "bot" ? " is-hidden" : ""}`} aria-hidden="true">
                    <img src="/images/brand/anqarion-logo-black.png?v=2" alt="Anqarion" width="18" height="17" />
                  </span>
                )}
                <div className="sa-bubble-wrap">
                  <p className="sa-bubble">{m.text}</p>
                  {m.links && (
                    <div className="sa-links">
                      {m.links.map((l, j) => l.href ? (
                        <a key={l.label} style={{ animationDelay: `${180 + j * 70}ms` }} className="sa-action is-ghost" href={l.href} target="_blank" rel="noreferrer">{l.label}<Arrow diagonal /></a>
                      ) : (
                        <a key={l.label} style={{ animationDelay: `${180 + j * 70}ms` }} className="sa-action" href={l.to} onClick={(e) => { e.preventDefault(); go(l); }}>{l.label}<Arrow diagonal /></a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="sa-row is-bot">
                <span className="sa-mini" aria-hidden="true"><img src="/images/brand/anqarion-logo-black.png?v=2" alt="Anqarion" width="18" height="17" /></span>
                <div className="sa-bubble sa-typing" aria-label="Assistant is typing"><i /><i /><i /></div>
              </div>
            )}
            {suggest.length > 0 && !typing && (
              <div className="sa-suggest" key={msgs.length}>
                {suggest.map((s, i) => (
                  <button key={s} type="button" className="sa-chip" style={{ animationDelay: `${120 + i * 60}ms` }} onClick={() => ask(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>

          <form className="sa-form" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
            <label htmlFor="sa-input" className="visually-hidden">Ask about Anqariondevs</label>
            <input
              id="sa-input"
              name="question"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about services, SEO, security…"
              autoComplete="off"
              maxLength={300}
            />
            <button type="submit" className={`sa-send${draft.trim() ? " is-ready" : ""}`} aria-label="Send" disabled={!draft.trim() || typing}>
              <PaperPlaneRightIcon weight="fill" key={sent} />
            </button>
          </form>
          <p className="sa-by">
            <a href="https://kodaai-app.vercel.app" translate="no">by KodaAi</a>
          </p>
        </section>
      )}

      {teaser && !open && (
        <button type="button" className="sa-teaser" onClick={openPanel}>
          Got a question? <strong>Ask me.</strong>
        </button>
      )}

      <button
        ref={toggleRef}
        type="button"
        className={`sa-toggle${open && !closing ? " is-on" : ""}${teaser ? " is-nudge" : ""}`}
        aria-expanded={open}
        aria-label={open ? "Close assistant" : "Ask Anqariondevs"}
        onClick={() => (open ? close() : openPanel())}
        onPointerEnter={() => { saLoad(); }}
      >
        <span className="sa-toggle-icon" aria-hidden="true">
          <ChatCircleDotsIcon weight="fill" className="is-chat" />
          <XIcon weight="bold" className="is-x" />
        </span>
        {unread && <i className="sa-badge" aria-hidden="true" />}
      </button>
    </div>
  );
}

