import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownView } from "@/components/markdown-view";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = await prisma.kbArticle.findUnique({ where: { slug } });
  return { title: article?.title ?? "Article" };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await prisma.kbArticle.findUnique({ where: { slug } });
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <Link href="/kb" className="text-sm text-teal hover:underline">
        Knowledge base
      </Link>
      <div className="mt-3 text-xs uppercase tracking-wide text-muted">{article.category}</div>
      <div className="mt-6 rounded-lg border border-line bg-white px-5 py-6">
        <MarkdownView source={article.body} />
      </div>
      <p className="mt-3 text-xs text-muted">Updated {formatStamp(article.updatedAt)}</p>
    </article>
  );
}
