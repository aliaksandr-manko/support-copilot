export type MetricTicket = {
  status: string;
  category: string | null;
  createdAt: Date;
  firstResponseAt: Date | null;
  wasEscalated: boolean;
};

export type CategoryVolume = {
  category: string;
  count: number;
};

export type DashboardStats = {
  total: number;
  open: number;
  pending: number;
  escalated: number;
  resolved: number;
  untriaged: number;
  byCategory: CategoryVolume[];
  avgFirstResponseHours: number | null;
  firstResponseSample: number;
  escalationRate: number;
};

export function summarize(tickets: MetricTicket[]): DashboardStats {
  const counts = new Map<string, number>();
  let open = 0;
  let pending = 0;
  let escalated = 0;
  let resolved = 0;
  let untriaged = 0;
  let escalatedEver = 0;
  let totalMs = 0;
  let sample = 0;

  for (const ticket of tickets) {
    if (ticket.status === "open") open += 1;
    else if (ticket.status === "pending") pending += 1;
    else if (ticket.status === "escalated") escalated += 1;
    else if (ticket.status === "resolved") resolved += 1;

    if (!ticket.category) untriaged += 1;
    else counts.set(ticket.category, (counts.get(ticket.category) ?? 0) + 1);

    if (ticket.wasEscalated) escalatedEver += 1;
    if (ticket.firstResponseAt) {
      totalMs += ticket.firstResponseAt.getTime() - ticket.createdAt.getTime();
      sample += 1;
    }
  }

  const byCategory = [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));

  return {
    total: tickets.length,
    open,
    pending,
    escalated,
    resolved,
    untriaged,
    byCategory,
    avgFirstResponseHours: sample ? totalMs / sample / 3_600_000 : null,
    firstResponseSample: sample,
    escalationRate: tickets.length ? escalatedEver / tickets.length : 0,
  };
}
