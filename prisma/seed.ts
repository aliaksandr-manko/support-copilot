import { PrismaClient } from "@prisma/client";
import path from "path";
import { serializeCitations } from "../src/lib/citations";
import { loadKbFromDir } from "../src/lib/kb";
import { mockDraft } from "../src/lib/llm/mock";
import { retrieve } from "../src/lib/retrieval";
import { tickets } from "./seed-tickets";

const prisma = new PrismaClient();

function hoursAgo(hours: number, now: Date): Date {
  return new Date(now.getTime() - hours * 60 * 60 * 1000);
}

function minutesAfter(start: Date, minutes: number): Date {
  return new Date(start.getTime() + minutes * 60 * 1000);
}

async function main() {
  const now = new Date();
  const articles = loadKbFromDir(path.join(__dirname, "../content/kb"));

  await prisma.message.deleteMany();
  await prisma.escalation.deleteMany();
  await prisma.draft.deleteMany();
  await prisma.classification.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.kbArticle.deleteMany();

  for (const article of articles) {
    await prisma.kbArticle.create({
      data: {
        slug: article.slug,
        title: article.title,
        category: article.category,
        body: article.body,
        updatedAt: now,
      },
    });
  }

  for (const ticket of tickets) {
    const createdAt = hoursAgo(ticket.ageHours, now);
    const hits = retrieve(`${ticket.subject}\n${ticket.body}`, articles, 3);
    const assist = mockDraft(
      {
        subject: ticket.subject,
        body: ticket.body,
        customerName: ticket.customerName,
      },
      hits,
    );
    const citations = serializeCitations(hits);
    const respondedAt = ticket.firstResponseMinutes
      ? minutesAfter(createdAt, ticket.firstResponseMinutes)
      : null;

    await prisma.ticket.create({
      data: {
        number: ticket.number,
        subject: ticket.subject,
        body: ticket.body,
        customerName: ticket.customerName,
        customerEmail: ticket.customerEmail,
        organization: ticket.organization,
        product: ticket.product,
        channel: ticket.channel,
        status: ticket.status,
        createdAt,
        firstResponseAt: respondedAt,
        messages: {
          create: [
            {
              role: "customer",
              author: ticket.customerName,
              body: ticket.body,
              createdAt,
            },
            ...(ticket.reply && respondedAt
              ? [
                  {
                    role: "agent",
                    author: ticket.answeredBy ?? "VitaLink Support",
                    body: ticket.reply,
                    createdAt: respondedAt,
                  },
                ]
              : []),
            ...(ticket.followUp && respondedAt
              ? [
                  {
                    role: "customer",
                    author: ticket.customerName,
                    body: ticket.followUp,
                    createdAt: minutesAfter(respondedAt, 90),
                  },
                ]
              : []),
          ],
        },
        classification: ticket.triaged
          ? {
              create: {
                category: assist.category,
                priority: assist.priority,
                sentiment: assist.sentiment,
                reasoning: assist.reasoning,
                createdAt: minutesAfter(createdAt, 8),
              },
            }
          : undefined,
        draft: ticket.reply
          ? {
              create: {
                body: ticket.reply,
                status: "accepted",
                provider: "agent",
                citations,
                createdAt: respondedAt ?? minutesAfter(createdAt, 8),
              },
            }
          : ticket.triaged
            ? {
                create: {
                  body: assist.draft,
                  status: "suggested",
                  provider: "mock",
                  citations,
                  createdAt: minutesAfter(createdAt, 8),
                },
              }
            : undefined,
        escalation: ticket.escalationNote
          ? {
              create: {
                note: ticket.escalationNote,
                createdAt: respondedAt
                  ? minutesAfter(respondedAt, 20)
                  : minutesAfter(createdAt, 25),
              },
            }
          : undefined,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
