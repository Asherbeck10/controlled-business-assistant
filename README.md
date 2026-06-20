# Controlled Business Assistant

A local AI agent dashboard for everyday business tasks, powered by Claude (Anthropic). Five agent capabilities are available as tabs, with a persistent action log and task manager built in.

## Capabilities

| Tab | What it does |
| --- | --- |
| **Read Document** | Paste or upload text and ask Claude to extract, explain, or analyse it |
| **Search Knowledge** | Query your local knowledge base of saved documents |
| **Create Task** | Describe a task in plain English; Claude structures it and saves it to the task list |
| **Summarise Notes** | Paste raw notes; Claude returns a clean summary |
| **Generate Email** | Describe what you need to say; Claude drafts the email |

All interactions are logged to the **Action Log** sidebar and persisted in a local SQLite database.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **AI:** Anthropic SDK — `claude-sonnet-4-6`
- **Database:** SQLite via `better-sqlite3` (`data/app.db`)

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Add your Anthropic API key** to `.env.local`

   ```env
   ANTHROPIC_API_KEY=sk-ant-...
   ```

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

The SQLite database is created automatically at `data/app.db` on first run — no migration step needed.

## Project structure

```text
app/
  api/agent/          # API route handlers (one per capability)
  page.tsx            # Main dashboard shell
components/
  panels/             # Tab panel components (one per capability)
  ActionLog.tsx       # Sidebar action log
  TaskList.tsx        # Task list view
lib/
  claude.ts           # callClaude() wrapper
  db.ts               # SQLite connection and schema
  logger.ts           # logAction() helper
data/
  app.db              # SQLite database (git-ignored)
```

## Adding a new capability

1. Add an API route: `app/api/agent/<action>/route.ts` — call `callClaude()` and `logAction()`.
2. Add a panel component: `components/panels/<Name>Panel.tsx`.
3. Wire the tab in `app/page.tsx`.
