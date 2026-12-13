import type { Citation } from "./types";

export function parseCitations(raw: string): Citation[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      if (typeof row.slug !== "string" || typeof row.title !== "string") return [];
      const score = typeof row.score === "number" ? row.score : 0;
      return [{ slug: row.slug, title: row.title, score }];
    });
  } catch {
    return [];
  }
}

export function serializeCitations(items: Citation[]): string {
  return JSON.stringify(
    items.map((item) => ({
      slug: item.slug,
      title: item.title,
      score: Number(item.score.toFixed(4)),
    })),
  );
}
