import { isCategory, isPriority, isSentiment } from "../constants";
import type { AssistDraft } from "../types";

export function extractJsonObject(text: string): string {
  const withoutFence = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return withoutFence;
  return withoutFence.slice(start, end + 1);
}

export function parseAssistJson(text: string): Omit<AssistDraft, "provider"> {
  let data: unknown;
  try {
    data = JSON.parse(extractJsonObject(text));
  } catch {
    throw new Error("Model reply was not valid JSON.");
  }
  if (!data || typeof data !== "object") {
    throw new Error("Model reply was not a JSON object.");
  }

  const row = data as Record<string, unknown>;
  const rawCategory = typeof row.category === "string" ? row.category.trim() : "";
  const category = isCategory(rawCategory) ? rawCategory : "Data and reports";
  const rawPriority = typeof row.priority === "string" ? row.priority.trim().toLowerCase() : "";
  const priority = isPriority(rawPriority) ? rawPriority : "medium";
  const rawSentiment = typeof row.sentiment === "string" ? row.sentiment.trim().toLowerCase() : "";
  const sentiment = isSentiment(rawSentiment) ? rawSentiment : "neutral";
  const draft = typeof row.draft === "string" ? row.draft.trim() : "";
  if (!draft) throw new Error("Model reply did not include a draft.");

  let reasoning = typeof row.reasoning === "string" ? row.reasoning.trim() : "";
  if (!reasoning) reasoning = "No reasoning was returned with the draft.";
  if (rawCategory && !isCategory(rawCategory)) {
    reasoning = `${reasoning} Category was adjusted to ${category} because the model returned an unknown label.`;
  }

  return { category, priority, sentiment, reasoning, draft };
}
