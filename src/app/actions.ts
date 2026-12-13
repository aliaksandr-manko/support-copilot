"use server";

import { revalidatePath } from "next/cache";
import { serializeCitations } from "@/lib/citations";
import { CURRENT_AGENT } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { draftAssist } from "@/lib/llm";
import { retrieve } from "@/lib/retrieval";
import type { ActionResult } from "@/lib/types";

function refresh(ticketId: string) {
  revalidatePath("/");
  revalidatePath("/inbox");
  revalidatePath(`/inbox/${ticketId}`);
}

export async function runAssist(ticketId: string): Promise<ActionResult> {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { draft: true },
    });
    if (!ticket) return { ok: false, error: "Ticket not found." };
    if (ticket.draft?.status === "accepted") {
      return { ok: false, error: "A reply was already sent, so assist stays locked." };
    }

    const articles = await prisma.kbArticle.findMany();
    const hits = retrieve(`${ticket.subject}\n${ticket.body}`, articles, 3);
    const assist = await draftAssist(
      {
        subject: ticket.subject,
        body: ticket.body,
        customerName: ticket.customerName,
      },
      hits,
    );

    await prisma.$transaction([
      prisma.classification.upsert({
        where: { ticketId },
        create: {
          ticketId,
          category: assist.category,
          priority: assist.priority,
          sentiment: assist.sentiment,
          reasoning: assist.reasoning,
        },
        update: {
          category: assist.category,
          priority: assist.priority,
          sentiment: assist.sentiment,
          reasoning: assist.reasoning,
        },
      }),
      prisma.draft.upsert({
        where: { ticketId },
        create: {
          ticketId,
          body: assist.draft,
          status: "suggested",
          provider: assist.provider,
          citations: serializeCitations(hits),
        },
        update: {
          body: assist.draft,
          status: "suggested",
          provider: assist.provider,
          citations: serializeCitations(hits),
        },
      }),
    ]);

    refresh(ticketId);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Assist failed.";
    return { ok: false, error: message.slice(0, 280) };
  }
}

export async function saveDraft(ticketId: string, body: string): Promise<ActionResult> {
  const text = body.trim();
  if (!text) return { ok: false, error: "Write a reply before saving." };

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { draft: true },
  });
  if (!ticket) return { ok: false, error: "Ticket not found." };
  if (ticket.draft?.status === "accepted") {
    return { ok: false, error: "That reply was already sent." };
  }

  if (ticket.draft) {
    await prisma.draft.update({
      where: { ticketId },
      data: { body: text, status: "edited" },
    });
  } else {
    await prisma.draft.create({
      data: {
        ticketId,
        body: text,
        status: "edited",
        provider: "agent",
        citations: "[]",
      },
    });
  }

  refresh(ticketId);
  return { ok: true };
}

export async function acceptDraft(
  ticketId: string,
  body: string,
  mode: "pending" | "resolved",
): Promise<ActionResult> {
  const text = body.trim();
  if (!text) return { ok: false, error: "Write a reply before sending." };
  if (mode !== "pending" && mode !== "resolved") {
    return { ok: false, error: "Choose pending or resolved." };
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { draft: true },
  });
  if (!ticket) return { ok: false, error: "Ticket not found." };
  if (ticket.draft?.status === "accepted") {
    return { ok: false, error: "A reply was already sent." };
  }

  let status = ticket.status;
  if (status === "open" || status === "pending") status = mode;
  if (status === "escalated" && mode === "resolved") status = "resolved";

  const now = new Date();
  await prisma.$transaction([
    ticket.draft
      ? prisma.draft.update({
          where: { ticketId },
          data: { body: text, status: "accepted", provider: ticket.draft.provider },
        })
      : prisma.draft.create({
          data: {
            ticketId,
            body: text,
            status: "accepted",
            provider: "agent",
            citations: "[]",
          },
        }),
    prisma.message.create({
      data: {
        ticketId,
        role: "agent",
        author: CURRENT_AGENT,
        body: text,
        createdAt: now,
      },
    }),
    prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status,
        firstResponseAt: ticket.firstResponseAt ?? now,
      },
    }),
  ]);

  refresh(ticketId);
  return { ok: true };
}

export async function escalateTicket(ticketId: string, note: string): Promise<ActionResult> {
  const text = note.trim();
  if (text.length < 40) {
    return { ok: false, error: "Add a note for L2 before escalating. The template is a start." };
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { escalation: true },
  });
  if (!ticket) return { ok: false, error: "Ticket not found." };
  if (ticket.escalation) return { ok: false, error: "This ticket is already with L2." };

  await prisma.$transaction([
    prisma.escalation.create({
      data: { ticketId, note: text },
    }),
    prisma.ticket.update({
      where: { id: ticketId },
      data: { status: "escalated" },
    }),
  ]);

  refresh(ticketId);
  return { ok: true };
}
