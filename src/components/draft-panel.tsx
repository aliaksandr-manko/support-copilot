"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { acceptDraft, escalateTicket, runAssist, saveDraft } from "@/app/actions";
import type { ActionResult } from "@/lib/types";
import { providerLabel } from "@/lib/format";
import { PriorityBadge, SentimentText, StatusBadge } from "./badges";
import { Button } from "./button";

type ArticleLink = { slug: string; title: string; score: number };

type Props = {
  ticketId: string;
  status: string;
  template: string;
  classification: {
    category: string;
    priority: string;
    sentiment: string;
    reasoning: string;
  } | null;
  draft: {
    body: string;
    status: string;
    provider: string;
  } | null;
  articles: ArticleLink[];
  articleLabel: string;
  escalation: { note: string; createdAt: string } | null;
};

export function DraftPanel({
  ticketId,
  status,
  template,
  classification,
  draft,
  articles,
  articleLabel,
  escalation,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState(template);
  const locked = draft?.status === "accepted";

  function run(action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function onRerun() {
    if (draft?.status === "edited" && !window.confirm("Re-run assist and replace the reply you edited?")) {
      return;
    }
    run(() => runAssist(ticketId));
  }

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Triage</h2>
          {classification ? <PriorityBadge priority={classification.priority} /> : null}
        </div>
        {classification ? (
          <div className="mt-3 space-y-2 text-sm">
            <div className="font-medium">{classification.category}</div>
            <div className="text-muted">
              Sentiment <SentimentText sentiment={classification.sentiment} />
            </div>
            <p className="leading-6 text-ink">{classification.reasoning}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm leading-6 text-muted">
            No triage yet. Assist will set a category, priority, and sentiment, then draft a reply from the articles below.
          </p>
        )}
        {locked ? null : (
          <Button className="mt-3" variant={classification ? "ghost" : "primary"} disabled={pending} onClick={onRerun}>
            {classification ? "Re-run assist" : "Run assist"}
          </Button>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold">{articleLabel}</h2>
        {articles.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No article scored above zero for this ticket.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {articles.map((article) => (
              <li key={article.slug} className="rounded-md border border-line px-3 py-2">
                <Link href={`/kb/${article.slug}`} className="text-sm font-medium text-teal hover:underline">
                  {article.title}
                </Link>
                <div className="mt-1 text-xs text-muted">similarity {article.score.toFixed(2)}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Reply</h2>
          {draft ? (
            <span className="text-xs text-muted">
              {providerLabel(draft.provider)}
              {draft.status === "suggested" ? " · Suggested" : null}
              {draft.status === "edited" ? " · Edited" : null}
            </span>
          ) : null}
        </div>
        {locked ? (
          <div className="mt-3">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted">
              <StatusBadge status={status} />
              Sent. The text is in the thread.
            </div>
            <pre className="whitespace-pre-wrap rounded-md border border-line bg-paper p-3 font-sans text-sm leading-6">
              {draft?.body}
            </pre>
          </div>
        ) : (
          <ReplyEditor
            key={draft?.body ?? ""}
            initialBody={draft?.body ?? ""}
            pending={pending}
            onSave={(text) => run(() => saveDraft(ticketId, text))}
            onSend={(text) => run(() => acceptDraft(ticketId, text, "pending"))}
            onResolve={(text) => run(() => acceptDraft(ticketId, text, "resolved"))}
          />
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold">Escalate to L2</h2>
        {escalation ? (
          <div className="mt-3">
            <div className="text-xs text-muted">Sent {escalation.createdAt}</div>
            <pre className="mt-2 whitespace-pre-wrap rounded-md border border-line bg-paper p-3 font-sans text-sm leading-6">
              {escalation.note}
            </pre>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="text-sm leading-6 text-muted">
              L2 gets this note, not the whole thread. Fill in the steps you already tried.
            </p>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={14}
              className="w-full rounded-md border border-line bg-white p-3 text-sm leading-6"
            />
            <Button variant="danger" disabled={pending} onClick={() => run(() => escalateTicket(ticketId, note))}>
              Escalate
            </Button>
          </div>
        )}
      </section>

      {error ? <p className="text-sm text-rose-800">{error}</p> : null}
    </div>
  );
}

function ReplyEditor({
  initialBody,
  pending,
  onSave,
  onSend,
  onResolve,
}: {
  initialBody: string;
  pending: boolean;
  onSave: (body: string) => void;
  onSend: (body: string) => void;
  onResolve: (body: string) => void;
}) {
  const [body, setBody] = useState(initialBody);

  return (
    <>
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={12}
        placeholder="Write a reply, or run assist to draft one from the knowledge base."
        className="mt-3 w-full rounded-md border border-line bg-white p-3 text-sm leading-6"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="ghost" disabled={pending} onClick={() => onSave(body)}>
          Save edit
        </Button>
        <Button disabled={pending} onClick={() => onSend(body)}>
          Send reply
        </Button>
        <Button variant="ghost" disabled={pending} onClick={() => onResolve(body)}>
          Send and resolve
        </Button>
      </div>
    </>
  );
}
