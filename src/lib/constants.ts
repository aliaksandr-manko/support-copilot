export const CATEGORIES = [
  "Device connectivity",
  "Alarms and thresholds",
  "EHR integration",
  "Account access",
  "Billing",
  "Installation",
  "Data and reports",
  "Compliance and audit",
  "Mobile app",
  "Hardware replacement",
] as const;

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export const SENTIMENTS = ["positive", "neutral", "frustrated", "negative"] as const;

export const STATUSES = ["open", "pending", "escalated", "resolved"] as const;

export const CURRENT_AGENT = "Aliaksandr Manko";

export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Sentiment = (typeof SENTIMENTS)[number];
export type Status = (typeof STATUSES)[number];

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isPriority(value: string): value is Priority {
  return (PRIORITIES as readonly string[]).includes(value);
}

export function isSentiment(value: string): value is Sentiment {
  return (SENTIMENTS as readonly string[]).includes(value);
}
