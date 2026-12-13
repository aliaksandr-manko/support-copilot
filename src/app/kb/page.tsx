import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { prisma } from "@/lib/db";

export const metadata = { title: "Knowledge base" };

export default async function KnowledgeBasePage() {
  const articles = await prisma.kbArticle.findMany({ orderBy: { title: "asc" } });
  const groups = CATEGORIES.map((category) => ({
    category,
    articles: articles.filter((article) => article.category === category),
  })).filter((group) => group.articles.length > 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Knowledge base</h1>
        <p className="mt-1 text-sm leading-6 text-muted">
          Internal articles for VitaLink. Assist cites these. They are not customer-facing.
        </p>
      </header>
      {groups.length === 0 ? (
        <p className="text-sm text-muted">No articles yet. Seed the database to load them.</p>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.category}>
              <h2 className="text-sm font-semibold">{group.category}</h2>
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-white">
                {group.articles.map((article) => (
                  <li key={article.slug}>
                    <Link href={`/kb/${article.slug}`} className="block px-4 py-3 text-sm hover:bg-paper">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
