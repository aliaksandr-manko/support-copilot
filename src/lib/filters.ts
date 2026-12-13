import type { Prisma } from "@prisma/client";
import { CATEGORIES, PRIORITIES, STATUSES } from "./constants";

export type InboxFilters = {
  q?: string;
  status?: string;
  priority?: string;
  category?: string;
  triage?: "none" | "done";
};

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function allowed(value: string | undefined, options: readonly string[]): string | undefined {
  if (!value) return undefined;
  return options.includes(value) ? value : undefined;
}

export function parseInboxFilters(input: Record<string, string | string[] | undefined>): InboxFilters {
  const q = first(input.q)?.trim();
  const triage = first(input.triage);
  return {
    q: q || undefined,
    status: allowed(first(input.status), STATUSES),
    priority: allowed(first(input.priority), PRIORITIES),
    category: allowed(first(input.category), CATEGORIES),
    triage: triage === "none" || triage === "done" ? triage : undefined,
  };
}

export function ticketWhere(filters: InboxFilters): Prisma.TicketWhereInput {
  const where: Prisma.TicketWhereInput = {};
  if (filters.status) where.status = filters.status;

  const q = filters.q?.trim();
  if (q) {
    const numberMatch = /^(?:vl-?)?(\d+)$/i.exec(q);
    if (numberMatch) {
      where.number = Number(numberMatch[1]);
    } else {
      where.OR = [
        { subject: { contains: q } },
        { customerName: { contains: q } },
        { organization: { contains: q } },
        { body: { contains: q } },
      ];
    }
  }

  if (filters.triage === "none") {
    where.classification = { is: null };
  } else if (filters.priority || filters.category) {
    where.classification = {
      is: {
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.category ? { category: filters.category } : {}),
      },
    };
  } else if (filters.triage === "done") {
    where.classification = { isNot: null };
  }

  return where;
}

export function filtersActive(filters: InboxFilters): boolean {
  return Boolean(filters.q || filters.status || filters.priority || filters.category || filters.triage);
}
