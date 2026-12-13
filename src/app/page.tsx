import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { formatAge, formatDurationHours, formatPercent, ticketLabel } from "@/lib/format";
import { loadDashboard } from "@/lib/tickets";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { stats, escalated, needsResponse } = await loadDashboard();
  const max = Math.max(...stats.byCategory.map((row) => row.count), 1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          VitaLink application support. These figures are the tickets on this desk right now, not a rolling week.
          First response is the time from open to the first reply we sent.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open" value={String(stats.open)} hint={`${stats.untriaged} not triaged`} href="/inbox?status=open" />
        <Stat label="Pending" value={String(stats.pending)} hint="Waiting on the customer" href="/inbox?status=pending" />
        <Stat
          label="Avg first response"
          value={formatDurationHours(stats.avgFirstResponseHours)}
          hint={stats.firstResponseSample ? `${stats.firstResponseSample} tickets replied` : "No replies yet"}
        />
        <Stat
          label="Escalation rate"
          value={formatPercent(stats.escalationRate)}
          hint={`${stats.escalated} currently with L2`}
          href="/inbox?status=escalated"
        />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="rounded-lg border border-line bg-white p-4">
          <h2 className="text-sm font-semibold">Volume by category</h2>
          <p className="mt-1 text-xs text-muted">Classified tickets only. Untriaged work is not in the bars.</p>
          {stats.byCategory.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No classified tickets yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {stats.byCategory.map((row) => (
                <li key={row.category} className="grid grid-cols-[minmax(0,11rem)_1fr_2rem] items-center gap-3">
                  <Link href={`/inbox?category=${encodeURIComponent(row.category)}`} className="truncate text-sm hover:underline">
                    {row.category}
                  </Link>
                  <div className="h-2.5 rounded-full bg-paper">
                    <div
                      className="h-2.5 rounded-full bg-teal"
                      style={{ width: `${Math.max(8, (row.count / max) * 100)}%` }}
                    />
                  </div>
                  <div className="text-right text-sm tabular-nums">{row.count}</div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-line bg-white p-4">
          <h2 className="text-sm font-semibold">With L2, oldest first</h2>
          {escalated.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Nothing is escalated.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {escalated.map((ticket) => (
                <li key={ticket.id} className="py-3">
                  <Link href={`/inbox/${ticket.id}`} className="text-sm font-medium hover:underline">
                    {ticketLabel(ticket.number)} · {ticket.subject}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                    <span>{ticket.organization}</span>
                    <span>{formatAge(ticket.createdAt)}</span>
                    <PriorityBadge priority={ticket.classification?.priority} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-4 rounded-lg border border-line bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Open, no reply yet</h2>
          <Link href="/inbox?status=open" className="text-sm text-teal hover:underline">
            Full queue
          </Link>
        </div>
        {needsResponse.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Every open ticket has a first reply.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {needsResponse.map((ticket) => (
              <li key={ticket.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/inbox/${ticket.id}`} className="text-sm font-medium hover:underline">
                    {ticketLabel(ticket.number)} · {ticket.subject}
                  </Link>
                  <div className="mt-1 text-xs text-muted">
                    {ticket.customerName} · {ticket.organization}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={ticket.status} />
                  <span className="w-8 text-right text-sm tabular-nums text-muted">{formatAge(ticket.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint, href }: { label: string; value: string; hint: string; href?: string }) {
  const body = (
    <>
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-3xl font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-muted">{hint}</div>
    </>
  );
  const className = "rounded-lg border border-line bg-white px-4 py-3";
  if (!href) return <div className={className}>{body}</div>;
  return (
    <Link href={href} className={`${className} hover:border-teal`}>
      {body}
    </Link>
  );
}
