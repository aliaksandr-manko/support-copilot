import type { Priority, Sentiment } from "./constants";

export type TicketText = {
  subject: string;
  body: string;
  customerName: string;
};

export type ArticleRef = {
  slug: string;
  title: string;
  category: string;
  body: string;
};

export type ScoredArticle = ArticleRef & {
  score: number;
};

export type AssistDraft = {
  category: string;
  priority: Priority;
  sentiment: Sentiment;
  reasoning: string;
  draft: string;
  provider: "mock" | "remote";
};

export type Citation = {
  slug: string;
  title: string;
  score: number;
};

export type ActionResult = { ok: true } | { ok: false; error: string };
