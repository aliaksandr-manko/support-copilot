import { CATEGORIES } from "../constants";
import type { ScoredArticle, TicketText } from "../types";

function snippet(body: string): string {
  const flat = body.replace(/\s+/g, " ").trim();
  if (flat.length <= 700) return flat;
  return `${flat.slice(0, 700)}…`;
}

export function buildChat(ticket: TicketText, articles: ScoredArticle[]): { system: string; user: string } {
  const articleBlock = articles.length
    ? articles
        .map((article, index) => `${index + 1}. ${article.title} (${article.slug})\n${snippet(article.body)}`)
        .join("\n\n")
    : "No knowledge-base articles were retrieved.";

  return {
    system: [
      "You are a VitaLink application support agent drafting one ticket reply.",
      "VitaLink is a remote patient monitoring product: VitaBand wearable, Clinic Gateway, VitaLink Clinic on iPad, VitaLink Portal, and EHR interfaces.",
      "Respond with JSON only, no markdown fence, in this shape:",
      '{"category":"...","priority":"low|medium|high|urgent","sentiment":"positive|neutral|frustrated|negative","reasoning":"one or two sentences","draft":"the reply"}',
      `Category must be one of: ${CATEGORIES.join(", ")}.`,
      "Write the reply as VitaLink Application Support, to the customer by first name.",
      "Use short sentences. Cite the knowledge-base article titles you were given by name.",
      "Do not invent settings, clinical advice, or article titles. Do not promise a clock time.",
    ].join("\n"),
    user: [
      `Customer: ${ticket.customerName}`,
      `Subject: ${ticket.subject}`,
      "",
      ticket.body,
      "",
      "Knowledge-base articles:",
      articleBlock,
    ].join("\n"),
  };
}
