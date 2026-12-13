import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../src/lib/constants";
import { buildChat } from "../src/lib/llm/prompt";
import { classify, mockDraft } from "../src/lib/llm/mock";
import { parseAssistJson } from "../src/lib/llm/parse";
import { tickets } from "../prisma/seed-tickets";
import type { ScoredArticle } from "../src/lib/types";

const article: ScoredArticle = {
  slug: "vitaband-offline-checklist",
  title: "VitaBand offline checklist",
  category: "Device connectivity",
  body: "Power-cycle the gateway when a band is offline.",
  score: 0.42,
};

describe("classify", () => {
  it("is stable for the same text", () => {
    const text = "Epic ADT feed stopped. MRN 100293 was not created.";
    expect(classify(text)).toEqual(classify(text));
  });

  it("marks an Epic admit miss as a high EHR ticket", () => {
    expect(classify("Epic ADT feed stopped. Patients are not created. MRN 100293.")).toMatchObject({
      category: "EHR integration",
      priority: "high",
    });
  });

  it("marks an outage as urgent and negative", () => {
    expect(
      classify("This is the third outage. Monitoring was down for 40 minutes. This is unacceptable."),
    ).toMatchObject({
      category: "Device connectivity",
      priority: "urgent",
      sentiment: "negative",
    });
  });

  it("marks a how-to as low priority", () => {
    expect(classify("How do I acknowledge an alarm from the floor?")).toMatchObject({
      category: "Alarms and thresholds",
      priority: "low",
    });
  });

  it("falls back when nothing matches", () => {
    expect(classify("Hello there, the coffee in the break room is fine.")).toMatchObject({
      category: "Data and reports",
      priority: "medium",
      sentiment: "neutral",
    });
  });
});

describe("mock drafts", () => {
  it("addresses the customer and cites the article", () => {
    const draft = mockDraft(
      {
        subject: "Band offline",
        body: "The band is offline and we have no readings.",
        customerName: "Helen Cho",
      },
      [article],
    );
    expect(draft.provider).toBe("mock");
    expect(draft.draft).toContain("Hi Helen,");
    expect(draft.draft).toContain("VitaBand offline checklist");
    expect(draft.category).toBe("Device connectivity");
  });
});

describe("demo queue", () => {
  it("has 40 tickets spread across the real categories", () => {
    expect(tickets).toHaveLength(40);
    expect(new Set(tickets.map((ticket) => ticket.number)).size).toBe(40);
    expect(tickets.filter((ticket) => ticket.status === "escalated")).toHaveLength(6);
    expect(tickets.filter((ticket) => ticket.status !== "open").every((ticket) => ticket.triaged)).toBe(true);
    expect(tickets.filter((ticket) => ticket.status === "escalated").every((ticket) => ticket.escalationNote)).toBe(
      true,
    );
    expect(
      tickets.filter((ticket) => ticket.reply).every((ticket) => ticket.firstResponseMinutes && ticket.answeredBy),
    ).toBe(true);

    const counts = new Map<string, number>();
    for (const ticket of tickets) {
      const result = classify(`${ticket.subject}\n${ticket.body}`);
      expect(CATEGORIES).toContain(result.category);
      counts.set(result.category, (counts.get(result.category) ?? 0) + 1);
    }
    expect(counts.size).toBeGreaterThanOrEqual(8);
  });

  it("keeps the angry outage and the battery question in the right buckets", () => {
    const outage = tickets.find((ticket) => ticket.number === 2437);
    const battery = tickets.find((ticket) => ticket.number === 2436);
    expect(outage).toBeTruthy();
    expect(battery).toBeTruthy();
    expect(classify(`${outage?.subject}\n${outage?.body}`)).toMatchObject({
      category: "Device connectivity",
      priority: "urgent",
      sentiment: "negative",
    });
    expect(classify(`${battery?.subject}\n${battery?.body}`)).toMatchObject({
      category: "Device connectivity",
      priority: "low",
      sentiment: "positive",
    });
  });
});

describe("model reply parsing", () => {
  it("reads a fenced payload and drops an unknown category", () => {
    const parsed = parseAssistJson(
      "```json\n" +
        JSON.stringify({
          category: "Something else",
          priority: "HIGH",
          sentiment: "frustrated",
          reasoning: "The feed is late.",
          draft: "Hi Sofia, I am looking at the queue.",
        }) +
        "\n```",
    );
    expect(parsed.category).toBe("Data and reports");
    expect(parsed.priority).toBe("high");
    expect(parsed.sentiment).toBe("frustrated");
    expect(parsed.reasoning).toContain("unknown label");
    expect(parsed.draft).toContain("Sofia");
  });

  it("pulls JSON out of a short preamble", () => {
    const parsed = parseAssistJson(
      'Here you go {"category":"Billing","priority":"medium","sentiment":"neutral","reasoning":"Invoice.","draft":"Hi Owen, I have the quote."}',
    );
    expect(parsed.category).toBe("Billing");
  });

  it("rejects a reply with no draft", () => {
    expect(() => parseAssistJson('{"category":"Billing","draft":"  "}')).toThrow(/draft/i);
  });
});

describe("prompt", () => {
  it("includes the article title the model is allowed to cite", () => {
    const chat = buildChat(
      { subject: "Offline", body: "The band is offline.", customerName: "Helen Cho" },
      [article],
    );
    expect(chat.system).toContain("Device connectivity");
    expect(chat.user).toContain("Helen Cho");
    expect(chat.user).toContain("VitaBand offline checklist");
  });
});
