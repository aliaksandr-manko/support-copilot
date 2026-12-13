# Support Copilot

Support Copilot is the ticket desk I wanted on the days I was covering L1 for a medical-device application: one queue, a first pass at category, priority, and sentiment, the knowledge-base article that actually matches, and a draft reply I can edit before it goes out. The product in the demo is VitaLink, a fictional remote patient monitoring platform (wrist-worn VitaBand, clinic gateway, iPad app, portal, and Epic/Cerner interfaces). Triage calls an OpenAI-compatible model when `LLM_API_KEY` is set, and a deterministic offline drafter when it is not, so the demo and the tests run with no network call.

## Features

- Inbox with search and filters for status, priority, category, and whether a ticket has been triaged.
- Per ticket: category, priority, and sentiment, with a short reason you can read before you trust it.
- TF-IDF retrieval over the seeded knowledge base. The articles that scored are listed on the ticket, with the similarity, and the draft cites them by title.
- Edit the draft, save it, send it (ticket goes to pending), or send and resolve. The sent text is stored on the thread. The first send sets the first-response time.
- Escalation to L2 with a note template filled from the ticket. The note is what L2 gets, not the whole thread.
- Dashboard: volume by category, average first response time, escalation rate, plus the escalated queue and the open tickets that still have no reply.
- Knowledge base browser for the same articles assist uses.
- Seeded demo: 40 tickets and 15 articles from clinic application support (connectivity, alarms, EHR feeds, access, billing, installs, exports, audit logs, the iPad app, hardware replacement).

## Screenshots

![Dashboard with volume by category, first response time, and escalation rate](docs/screenshots/dashboard.png)

![Ticket queue with status, priority, and age](docs/screenshots/inbox.png)

![Ticket workspace with triage, a cited article, and a draft reply](docs/screenshots/ticket.png)

![Knowledge base grouped by category](docs/screenshots/knowledge-base.png)

![A knowledge-base article](docs/screenshots/article.png)

## Tech stack

- Next.js (App Router) and React, TypeScript
- Tailwind CSS
- Prisma with SQLite for local development
- Vitest
- GitHub Actions for lint and tests

No chart library and no model SDK. The dashboard bars are CSS. The model call is `fetch` against a chat-completions URL.

## Architecture

The UI is server-rendered. Pages read Prisma. Mutations (run assist, save or send a draft, escalate) are server actions.

Assist does two steps, and they stay separate on purpose:

1. Retrieval scores the ticket text against the knowledge-base articles with TF-IDF (title boosted) and keeps the strong matches.
2. The drafter classifies the ticket and writes the reply. With no API key, that drafter is a keyword table and a fixed letter template, so the same ticket always produces the same category, priority, sentiment, and draft. With `LLM_API_KEY`, the same articles are sent to `{LLM_BASE_URL}/chat/completions` and the reply is parsed as JSON. Citations still come from retrieval, not from whatever titles the model feels like inventing.

```
browser
  server components  ->  Prisma  ->  SQLite
  server actions     ->  retrieve (TF-IDF)  ->  mock drafter or chat completions
```

The schema uses strings rather than database enums, so the same models can move to Postgres without a rewrite of the application code.

## Run locally

Node 20 or newer.

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The desk signs you in as a single demo agent. There is no password. Leave `LLM_API_KEY` empty unless you want a live model.

`npm run db:setup` applies the migration and seeds in one step.

## Tests

```bash
npm test
```

The suite covers retrieval against the real articles, the offline classifier and draft, JSON parsing for model replies, dashboard math (volume, first response, escalation rate), the escalation note, inbox filters, and the shape of the 40 seeded tickets. It does not call a model and it does not need the database.

Lint:

```bash
npm run lint
```

GitHub Actions runs both on push and on pull requests.

## Environment variables

Copy `.env.example` to `.env`. Do not commit `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Prisma database URL. Locally this is `file:./dev.db` (path relative to the `prisma` folder). |
| `LLM_API_KEY` | Bearer token for the chat-completions API. Empty means the offline drafter. |
| `LLM_BASE_URL` | API origin, default `https://api.openai.com/v1`. Any compatible host works. |
| `LLM_MODEL` | Model name, default `gpt-4o-mini`. |

## Deployment

The app is a normal Next.js project, so Vercel can build it (`prisma generate && next build`).

SQLite is for local development. A serverless instance will not keep a file database. For a real deploy, point Prisma at Postgres (Neon or Vercel Postgres):

1. Change the datasource `provider` in `prisma/schema.prisma` from `sqlite` to `postgresql`.
2. Set `DATABASE_URL` to the Postgres URL.
3. Create a fresh migration for Postgres (`npx prisma migrate dev`) and run `npx prisma migrate deploy` against that database.
4. Seed with `npm run db:seed` if you want the demo data.
5. Set `LLM_API_KEY` only if you want live drafts. The app works without it.

There is no authentication. Do not put a deploy on the public internet with real patient data. The tickets here are fictional.

## What I'd improve next

- Sign-in, and a real agent on the reply instead of one shared demo user.
- Postgres as the default for anything hosted, with the SQLite file kept for the laptop.
- Embeddings once a key is available. TF-IDF is enough for fifteen articles and it stays testable offline. It will not survive a few hundred articles that share the same words.
- SLA clocks, queue ownership, and an actual send. Accepting a draft writes it on the ticket. It does not send email.
- Keep the diff when someone edits a draft. That is the useful signal for changing the prompt later, and the offline drafter cannot learn it.
