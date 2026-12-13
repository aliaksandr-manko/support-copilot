import type { ArticleRef, ScoredArticle } from "./types";

const STOP = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "has", "have", "had", "not", "but", "you", "your", "our", "they", "their",
  "about", "into", "over", "after", "before", "when", "what", "which", "who",
  "how", "can", "all", "any", "its", "been", "will", "just", "than", "then",
  "also", "onto", "per", "via", "there", "here", "out", "off",
]);

// TF-IDF with a title boost (the title is repeated so a subject-line match
// outranks a passing mention in a long article). Fifteen articles do not
// need an embedding API, and this stays deterministic in tests.
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP.has(token));
}

function idf(total: number, docsWithTerm: number): number {
  return Math.log((total + 1) / (docsWithTerm + 1)) + 1;
}

function weights(tokens: string[], documentFrequency: Map<string, number>, total: number): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);

  const vector = new Map<string, number>();
  for (const [token, count] of counts) {
    const tf = 1 + Math.log(count);
    vector.set(token, tf * idf(total, documentFrequency.get(token) ?? 0));
  }
  return vector;
}

function cosine(left: Map<string, number>, right: Map<string, number>): number {
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (const value of left.values()) leftNorm += value * value;
  for (const value of right.values()) rightNorm += value * value;

  const smaller = left.size < right.size ? left : right;
  const other = smaller === left ? right : left;
  for (const [token, value] of smaller) {
    const match = other.get(token);
    if (match) dot += value * match;
  }
  if (leftNorm === 0 || rightNorm === 0) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function retrieve(query: string, articles: ArticleRef[], limit = 3): ScoredArticle[] {
  if (!query.trim() || articles.length === 0 || limit <= 0) return [];

  const documents = articles.map((article) =>
    tokenize(`${article.title} ${article.title} ${article.title} ${article.category} ${article.body}`),
  );

  const documentFrequency = new Map<string, number>();
  for (const tokens of documents) {
    for (const token of new Set(tokens)) {
      documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1);
    }
  }

  const queryVector = weights(tokenize(query), documentFrequency, articles.length);
  const ranked = articles
    .map((article, index) => ({
      ...article,
      score: cosine(queryVector, weights(documents[index], documentFrequency, articles.length)),
    }))
    .filter((article) => article.score > 0)
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));

  // Weak cousins of a real match (a shared word like "patient") clutter the panel.
  // If nothing clears the bar, keep the single best hit so a thin ticket still has a starting article.
  const strong = ranked.filter((article) => article.score >= 0.12);
  return (strong.length > 0 ? strong : ranked.slice(0, 1)).slice(0, limit);
}
