import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/badges";
import { DraftPanel } from "@/components/draft-panel";
import { parseCitations } from "@/lib/citations";
import { prisma } from "@/lib/db";
import { escalationTemplate } from "@/lib/escalation";
import { channelLabel, formatStamp, ticketLabel } from "@/lib/format";
import { retrieve } from "@/lib/retrieval";
import { getTicket } from "@/lib/tickets";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const ticket = await getTicket(id);
  return { title: ticket ? ticketLabel(ticket.number) : "Ticket" };
}

export default async function TicketPage({ params }: Props) {
  const { id } = await params;
  const ticket = await getTicket(id);
  if (!ticket) notFound();

  const articles = await prisma.kbArticle.findMany();
  const live = retrieve(`${ticket.subject}\n${ticket.body}`, articles, 3);
  const cited = ticket.draft ? parseCitations(ticket.draft.citations) : [];
  const shown = cited.length > 0 ? cited : live;
  const articleLabel = cited.length > 0 ? "Used for this draft" : "Matching articles";

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_400px]">
      <section className="min-w-0">
        <header className="border-b border-line bg-white px-4 py-5 md:px-8">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/inbox" className="text-teal hover:underline">
              Queue
            </Link>
            <span className="text-muted">{ticketLabel(ticket.number)}</span>
            <StatusBadge status={ticket.status} />
            <span className="text-muted">{channelLabel(ticket.channel)}</span>
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight">{ticket.subject}</h1>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Customer" value={ticket.customerName} detail={ticket.customerEmail} />
            <Field label="Organization" value={ticket.organization} />
            <Field label="Product" value={ticket.product} />
            <Field label="Opened" value={formatStamp(ticket.createdAt)} />
          </dl>
        </header>
        <ol className="space-y-4 px-4 py-6 md:px-8">
          {ticket.messages.map((message) => (
            <li
              key={message.id}
              className={`rounded-lg border px-4 py-3 ${
                message.role === "agent" ? "border-teal/20 bg-teal-soft" : "border-line bg-white"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-muted">
                <span className="font-medium text-ink">
                  {message.author}
                  <span className="ml-2 font-normal text-muted">{message.role === "agent" ? "Support" : "Customer"}</span>
                </span>
                <time dateTime={message.createdAt.toISOString()}>{formatStamp(message.createdAt)}</time>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{message.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <aside className="border-t border-line bg-white px-4 py-5 md:px-6 xl:sticky xl:top-0 xl:max-h-screen xl:overflow-y-auto xl:border-t-0 xl:border-l">
        <DraftPanel
          ticketId={ticket.id}
          status={ticket.status}
          template={escalationTemplate({
            number: ticket.number,
            subject: ticket.subject,
            customerName: ticket.customerName,
            organization: ticket.organization,
            product: ticket.product,
            category: ticket.classification?.category,
            priority: ticket.classification?.priority,
            body: ticket.body,
          })}
          classification={ticket.classification}
          draft={ticket.draft}
          articles={shown.map((article) => ({
            slug: article.slug,
            title: article.title,
            score: article.score,
          }))}
          articleLabel={articleLabel}
          escalation={
            ticket.escalation
              ? { note: ticket.escalation.note, createdAt: formatStamp(ticket.escalation.createdAt) }
              : null
          }
        />
      </aside>
    </div>
  );
}

function Field({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1">{value}</dd>
      {detail ? <dd className="text-xs text-muted">{detail}</dd> : null}
    </div>
  );
}
