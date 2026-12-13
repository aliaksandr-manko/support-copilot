import { summarize } from "./dashboard";
import { prisma } from "./db";
import { ticketWhere, type InboxFilters } from "./filters";

const ticketListInclude = { classification: true } as const;

export async function listTickets(filters: InboxFilters) {
  return prisma.ticket.findMany({
    where: ticketWhere(filters),
    include: ticketListInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function countTickets() {
  return prisma.ticket.count();
}

export async function getTicket(id: string) {
  return prisma.ticket.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      classification: true,
      draft: true,
      escalation: true,
    },
  });
}

export async function loadDashboard() {
  const tickets = await prisma.ticket.findMany({
    include: { classification: true, escalation: true },
    orderBy: { createdAt: "desc" },
  });

  const stats = summarize(
    tickets.map((ticket) => ({
      status: ticket.status,
      category: ticket.classification?.category ?? null,
      createdAt: ticket.createdAt,
      firstResponseAt: ticket.firstResponseAt,
      wasEscalated: ticket.escalation !== null,
    })),
  );

  const escalated = tickets
    .filter((ticket) => ticket.status === "escalated")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const needsResponse = tickets
    .filter((ticket) => ticket.status === "open" && !ticket.firstResponseAt)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .slice(0, 6);

  return { stats, escalated, needsResponse };
}
