import fs from "fs";
import path from "path";
import type { ArticleRef } from "./types";

export function parseKbFile(slug: string, raw: string): ArticleRef {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Missing frontmatter in ${slug}`);

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const index = line.indexOf(":");
    if (index === -1) continue;
    meta[line.slice(0, index).trim()] = line.slice(index + 1).trim();
  }

  if (!meta.title || !meta.category) {
    throw new Error(`Incomplete frontmatter in ${slug}`);
  }

  return {
    slug,
    title: meta.title,
    category: meta.category,
    body: match[2].trim(),
  };
}

export function loadKbFromDir(dir: string): ArticleRef[] {
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const slug = name.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(dir, name), "utf8");
      return parseKbFile(slug, raw);
    });
}
