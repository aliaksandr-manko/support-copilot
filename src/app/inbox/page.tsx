import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { Button } from "@/components/button";
import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/constants";
import { filtersActive, parseInboxFilters } from "@/lib/filters";
import { channelLabel, formatAge, priorityLabel, statusLabel, ticketLabel } from "@/lib/format";
import { countTickets, listTickets } from "@/lib/tickets";

export const metadata = { title: "Queue" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function InboxPage({ searchParams }: Props) {
  const filters = parseInboxFilters(await searchParams);
  const [rows, total] = await Promise.all([listTickets(filters), countTickets()]);
  const active = filtersActive(filters);

  return (
    <div className="px-4 py-6 md:px-8">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Queue</h1>
          <p className="mt-1 text-sm text-muted">
            {active ? `Showing ${rows.length} of ${total}` : `${total} tickets`} · VitaLink application support
          </p>
        </div>
      </header>

      <form action="/inbox" className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-white p-3">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-xs text-muted">
          Search
          <input
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Subject, customer, site, or VL-2401"
            className="h-9 rounded-md border border-line px-2 text-sm text-ink"
          />
        </label>
        <Select name="status" label="Status" value={filters.status} options={STATUSES.map((status) => ({ value: status, label: statusLabel(status) }))} />
        <Select name="priority" label="Priority" value={filters.priority} options={PRIORITIES.map((priority) => ({ value: priority, label: priorityLabel(priority) }))} />
        <Select name="category" label="Category" value={filters.category} options={CATEGORIES.map((category) => ({ value: category, label: category }))} />
        <Select
          name="triage"
          label="Triage"
          value={filters.triage}
          options={[
            { value: "done", label: "Triaged" },
            { value: "none", label: "Not triaged" },
          ]}
        />
        <Button type="submit">Apply</Button>
        {active ? (
          <Link href="/inbox" className="inline-flex h-9 items-center text-sm text-teal hover:underline">
            Clear
          </Link>
        ) : null}
      </form>

      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Ticket</th>
              <th className="px-3 py-2 font-medium">Subject</th>
              <th className="px-3 py-2 font-medium">Customer</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Priority</th>
              <th className="px-3 py-2 font-medium">Age</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-muted">
                  No tickets match these filters.
                </td>
              </tr>
            ) : (
              rows.map((ticket) => (
                <tr key={ticket.id} className="border-b border-line last:border-0 hover:bg-paper">
                  <td className="px-3 py-3 align-top tabular-nums text-muted">{ticketLabel(ticket.number)}</td>
                  <td className="px-3 py-3 align-top">
                    <Link href={`/inbox/${ticket.id}`} className="font-medium hover:underline">
                      {ticket.subject}
                    </Link>
                    <div className="mt-1 text-xs text-muted">
                      {ticket.product} · {channelLabel(ticket.channel)}
                      {ticket.classification ? ` · ${ticket.classification.category}` : " · Not triaged"}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <div>{ticket.customerName}</div>
                    <div className="text-xs text-muted">{ticket.organization}</div>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-3 py-3 align-top">
                    <PriorityBadge priority={ticket.classification?.priority} />
                  </td>
                  <td className="px-3 py-3 align-top tabular-nums text-muted">{formatAge(ticket.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Select({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <select name={name} defaultValue={value ?? ""} className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink">
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
