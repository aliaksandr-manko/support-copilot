import type { Priority, Sentiment } from "../constants";
import type { AssistDraft, ScoredArticle, TicketText } from "../types";

type Rule = { category: string; terms: string[] };

// More specific queues are listed first. Equal scores keep the earlier one,
// so "alarm" loses to a hardware or EHR hit when those words are also present.
const CATEGORY_RULES: Rule[] = [
  {
    category: "Hardware replacement",
    terms: ["replacement", "rma", "cracked", "housing", "serial", "transfer history"],
  },
  {
    category: "EHR integration",
    terms: ["epic", "cerner", "fhir", "adt", "oru", "hl7", "mrn", "interface engine", "z-segment", "duplicate patient"],
  },
  {
    category: "Billing",
    terms: ["invoice", "billing", "seat", "quote", "license", "billed"],
  },
  {
    category: "Compliance and audit",
    terms: ["audit", "survey", "compliance", "surveyor", "widget"],
  },
  {
    category: "Account access",
    terms: ["sign in", "login", "log in", "sso", "azure", "provision", "password", "locked out", "deactivate", "vpn"],
  },
  {
    category: "Alarms and thresholds",
    terms: ["alarm", "threshold", "spo2", "night mode", "heart rate", "acknowledge", "sms", "opted out"],
  },
  {
    category: "Installation",
    terms: ["go-live", "go live", "going live", "install", "checklist", "firewall", "new site"],
  },
  {
    category: "Mobile app",
    terms: ["crash", "ipados", "clinic app", "session expired"],
  },
  {
    category: "Data and reports",
    terms: ["csv", "export", "diastolic", "patient summary", "print"],
  },
  {
    category: "Device connectivity",
    terms: [
      "offline",
      "bluetooth",
      "pair",
      "wifi",
      "wi-fi",
      "gateway",
      "not syncing",
      "firmware",
      "disconnect",
      "battery life",
      "waterproof",
      "shower",
      "no readings",
      "outage",
      "another bed",
    ],
  },
];

const URGENT = [
  /patient safety/,
  /cannot monitor/,
  /monitoring (is|was) down/,
  /all (sites|clinics|units)/,
  /\boutage\b/,
  /survey (is )?(tomorrow|thursday|today|friday)/,
  /audit (is )?(tomorrow|today|thursday)/,
];

const HIGH = [
  /\b(several|multiple) (patients|bands|sites|units)\b/,
  /\bwhole site\b/,
  /\bbatch of\b/,
  /\bepic\b/,
  /\bcerner\b/,
  /\bcrash(es|ed|ing)?\b/,
  /\blocked out\b/,
  /not syncing/,
  /no readings/,
  /post-op/,
  /interface engine/,
];

const LOW = [/how do i/, /how to/, /where (is|do|can)/, /quick question/, /wondering/];

const NEGATIVE = [/unacceptable/, /furious/, /\bworst\b/, /lawyer/, /third (time|outage)/];
const FRUSTRATED = [/frustrated/, /still not/, /\bagain\b/, /not working/, /keeps /, /still firing/];
const POSITIVE = [/thank/, /\blove\b/, /appreciate/, /helpful/, /\bfaster\b/];

const GUIDANCE: Record<string, string> = {
  "Device connectivity":
    "When a VitaBand looks offline, start with the clinic gateway before re-pairing the band. Check power, the Wi-Fi the gateway is joined to, and that the band is still assigned to the right patient. If someone needs continuous monitoring while this is open, keep a manual spot-check going.",
  "Alarms and thresholds":
    "Alarm limits are set per unit, not per band. If a limit is firing all night, or not firing at all, the usual fix is the unit threshold or night mode, not a device swap. I would not change a limit clinical leadership has signed off without them confirming the new value.",
  "EHR integration":
    "Interface issues usually sit on the ADT or results queue, not on the band. I need the MRN, the message time, and whether Epic or Cerner shows the patient. Please hold off on creating a second chart by hand unless registration asks — duplicates are slow to merge.",
  "Account access":
    "Access problems are usually provisioning or SSO. I can check whether the user exists, which role they have, and whether the clinic tenant is still sending a login. The portal is reached over the internet, not through the hospital VPN.",
  Billing:
    "Seat counts on the invoice follow the license schedule, not the number of bands on a shelf. If the invoice does not match the quote, send the quote number and I will compare it to the seat ledger before anyone pays it.",
  Installation:
    "For a new site, the gateway needs outbound 443 to VitaLink and a 2.4 GHz network that reaches the rooms where patients wear the band. The installation article is the same checklist we use on a go-live call.",
  "Data and reports":
    "Exports come from the portal, not from the iPad. Pick the site and the date range first. Heart rate, SpO2, systolic, and diastolic are separate columns. A blank column usually means that vital was not captured.",
  "Compliance and audit":
    "The audit log is what we hand a surveyor: who viewed a patient, who changed a threshold, and who exported data. A long range can time out. Pull a week at a time if a 30-day file fails.",
  "Mobile app":
    "If VitaLink Clinic closes or keeps signing you out, note the iPadOS version and whether it is one iPad or the whole cart. A crash on the patient list after an OS update has a workaround in the article until the patch is on the cart.",
  "Hardware replacement":
    "A cracked housing or a band that fails the self-test can be replaced. I need the serial from the label on the back (it starts with VB-) and the site ID. History stays on the patient, not on the band.",
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchingTerms(text: string, terms: string[]): string[] {
  const haystack = text.toLowerCase();
  const hits: string[] = [];
  for (const term of terms) {
    const needle = term.toLowerCase();
    if (needle.includes(" ") || needle.includes("-")) {
      if (haystack.includes(needle)) hits.push(term);
      continue;
    }
    const pattern = new RegExp(`\\b${escapeRegExp(needle)}`, "i");
    if (pattern.test(haystack)) hits.push(term);
  }
  return hits;
}

function scorePriority(text: string): Priority {
  const haystack = text.toLowerCase();
  if (URGENT.some((pattern) => pattern.test(haystack))) return "urgent";
  if (HIGH.some((pattern) => pattern.test(haystack))) return "high";
  if (LOW.some((pattern) => pattern.test(haystack))) return "low";
  return "medium";
}

function scoreSentiment(text: string): Sentiment {
  const haystack = text.toLowerCase();
  if (NEGATIVE.some((pattern) => pattern.test(haystack))) return "negative";
  if (FRUSTRATED.some((pattern) => pattern.test(haystack))) return "frustrated";
  if (POSITIVE.some((pattern) => pattern.test(haystack))) return "positive";
  return "neutral";
}

export function classify(text: string): Pick<AssistDraft, "category" | "priority" | "sentiment" | "reasoning"> {
  let category = "Data and reports";
  let best = 0;
  let hits: string[] = [];

  for (const rule of CATEGORY_RULES) {
    const found = matchingTerms(text, rule.terms);
    if (found.length > best) {
      best = found.length;
      category = rule.category;
      hits = found;
    }
  }

  const priority = scorePriority(text);
  const sentiment = scoreSentiment(text);
  const shown = hits.slice(0, 4).join(", ");
  const reasoning = shown
    ? `Marked as ${category} at ${priority} priority. The ticket uses ${shown}, which is how this queue describes that kind of request. The tone reads as ${sentiment}.`
    : `No strong keyword match, so this stays ${category} at ${priority} priority until someone confirms it. The tone reads as ${sentiment}.`;

  return { category, priority, sentiment, reasoning };
}

export function mockDraft(ticket: TicketText, articles: ScoredArticle[]): AssistDraft {
  const classification = classify(`${ticket.subject}\n${ticket.body}`);
  const firstName = ticket.customerName.trim().split(/\s+/)[0] || "there";
  const guidance = GUIDANCE[classification.category] ?? GUIDANCE["Data and reports"];
  const cites = articles.map((article) => `- ${article.title}`).join("\n");
  const articleBlock = articles.length
    ? `The articles that match this request are:\n${cites}`
    : "I do not have a close knowledge-base match yet, so I am treating this as a general request.";

  const draft = [
    `Hi ${firstName},`,
    "",
    `Thanks for contacting VitaLink Support about "${ticket.subject}".`,
    "",
    guidance,
    "",
    articleBlock,
    "",
    "Reply with the clinic site ID and, if a device is involved, the VitaBand serial from the label on the back. I will stay on the ticket until we have a clear next step.",
    "",
    "Kind regards,",
    "VitaLink Application Support",
  ].join("\n");

  return { ...classification, draft, provider: "mock" };
}
