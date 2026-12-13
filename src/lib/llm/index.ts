import type { AssistDraft, ScoredArticle, TicketText } from "../types";
import { mockDraft } from "./mock";
import { remoteDraft } from "./remote";

export async function draftAssist(ticket: TicketText, articles: ScoredArticle[]): Promise<AssistDraft> {
  // No key means the offline drafter. Tests and the local demo depend on that.
  if (!process.env.LLM_API_KEY?.trim()) return mockDraft(ticket, articles);
  return remoteDraft(ticket, articles);
}

export { classify, mockDraft } from "./mock";
export { parseAssistJson } from "./parse";
export { buildChat } from "./prompt";
