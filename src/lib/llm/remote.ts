import type { AssistDraft, ScoredArticle, TicketText } from "../types";
import { parseAssistJson } from "./parse";
import { buildChat } from "./prompt";

type ChatResponse = {
  choices?: { message?: { content?: unknown } }[];
};

export async function remoteDraft(ticket: TicketText, articles: ScoredArticle[]): Promise<AssistDraft> {
  const key = process.env.LLM_API_KEY?.trim();
  if (!key) throw new Error("LLM_API_KEY is not set.");

  const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const chat = buildChat(ticket, articles);

  let response: Response;
  try {
    response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: chat.system },
          { role: "user", content: chat.user },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "request failed";
    throw new Error(`Could not reach the model API. ${message}`);
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 180);
    throw new Error(`Model request failed (${response.status}). ${detail}`);
  }

  const payload = (await response.json()) as ChatResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("Model returned an empty reply.");
  }

  return { ...parseAssistJson(content), provider: "remote" };
}
