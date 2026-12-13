import { describe, expect, it } from "vitest";
import { summarize } from "../src/lib/dashboard";
import { escalationTemplate } from "../src/lib/escalation";
import { parseInboxFilters, ticketWhere } from "../src/lib/filters";
import { formatAge, ticketLabel } from "../src/lib/format";
import { parseBlocks } from "../src/lib/markdown";

describe("summarize", () => {
  const created = new Date("2026-03-01T10:00:00Z");
  const replied = new Date("2026-03-01T12:30:00Z");

  it("counts volume, first response, and escalations", () => {
    const stats = summarize([
      {
        status: "open",
        category: "Billing",
        createdAt: created,
        firstResponseAt: null,
        wasEscalated: false,
      },
      {
        status: "escalated",
        category: "EHR integration",
        createdAt: created,
        firstResponseAt: replied,
        wasEscalated: true,
      },
      {
        status: "resolved",
        category: "Billing",
        createdAt: created,
        firstResponseAt: replied,
        wasEscalated: false,
      },
      {
        status: "open",
        category: null,
        createdAt: created,
        firstResponseAt: null,
        wasEscalated: false,
      },
    ]);

    expect(stats.total).toBe(4);
    expect(stats.open).toBe(2);
    expect(stats.untriaged).toBe(1);
    expect(stats.byCategory).toEqual([
      { category: "Billing", count: 2 },
      { category: "EHR integration", count: 1 },
    ]);
    expect(stats.avgFirstResponseHours).toBeCloseTo(2.5);
    expect(stats.firstResponseSample).toBe(2);
    expect(stats.escalationRate).toBeCloseTo(0.25);
  });

  it("does not divide by zero on an empty desk", () => {
    const stats = summarize([]);
    expect(stats.avgFirstResponseHours).toBeNull();
    expect(stats.escalationRate).toBe(0);
    expect(stats.byCategory).toEqual([]);
  });
});

describe("escalation template", () => {
  it("names the ticket, the customer, and the ask", () => {
    const note = escalationTemplate({
      number: 2401,
      subject: "VitaBand offline in room 214",
      customerName: "Helen Cho",
      organization: "Riverside General Hospital",
      product: "VitaBand",
      category: "Device connectivity",
      priority: "urgent",
      body: "The band has been offline since 06:40 and they cannot monitor the patient.",
    });
    expect(note).toContain("VL-2401");
    expect(note).toContain("Helen Cho (Riverside General Hospital)");
    expect(note).toContain("Device connectivity / urgent");
    expect(note).toContain("Ask for L2");
    expect(note).toContain("cannot monitor");
  });
});

describe("inbox filters", () => {
  it("ignores unknown values and reads a ticket number", () => {
    const filters = parseInboxFilters({
      q: "VL-2410",
      status: "nope",
      priority: "high",
      triage: "none",
    });
    expect(filters.status).toBeUndefined();
    expect(filters.priority).toBe("high");
    expect(filters.triage).toBe("none");
    expect(ticketWhere(filters)).toEqual({
      number: 2410,
      classification: { is: null },
    });
  });

  it("searches text when the query is not a number", () => {
    const where = ticketWhere(parseInboxFilters({ q: "Riverside", category: "Billing" }));
    expect(where.OR).toHaveLength(4);
    expect(where.classification).toEqual({ is: { category: "Billing" } });
  });
});

describe("formatting", () => {
  it("labels tickets and ages", () => {
    expect(ticketLabel(2401)).toBe("VL-2401");
    const now = new Date("2026-06-01T12:00:00Z");
    expect(formatAge(new Date("2026-06-01T11:20:00Z"), now)).toBe("40m");
    expect(formatAge(new Date("2026-06-01T08:00:00Z"), now)).toBe("4h");
    expect(formatAge(new Date("2026-05-28T12:00:00Z"), now)).toBe("4d");
  });
});

describe("markdown", () => {
  it("splits headings, paragraphs, and lists", () => {
    const blocks = parseBlocks("# Title\n\nA line\nstill the paragraph.\n\n- One\n- Two\n\n1. Step\n");
    expect(blocks).toEqual([
      { type: "h1", text: "Title" },
      { type: "p", text: "A line still the paragraph." },
      { type: "ul", items: ["One", "Two"] },
      { type: "ol", items: ["Step"] },
    ]);
  });
});
