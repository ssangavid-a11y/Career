# CareerTrack AI — Agent and contributor rules

## Project overview

CareerTrack AI is an independent, self-hosted commercial recruitment platform.
Database migrations, secrets, deployment and all project files are managed directly
by the owner and contributors — no third-party managed service controls this repository.

## Migration management

Migrations live in `drizzle/migrations/`. To apply pending migrations:

1. Take a Supabase database backup first (Supabase dashboard → Database → Backups).
2. Review each `*.sql` file — confirm it is non-destructive before applying.
3. Apply via the Supabase SQL editor or the Supabase CLI (`supabase db push`).
4. Version-control the migration file in the same PR as the code that depends on it.

**Pending migrations that need owner application (Supabase SQL editor):**

| File | Purpose | Pre-flight |
|---|---|---|
| `drizzle/migrations/0006_location_types.sql` | Adds location type columns | Verify no existing rows conflict |
| `drizzle/migrations/0007_pgvector.sql` | Adds pgvector extension + embedding column | Requires pg_vector enabled in Supabase |
| `drizzle/migrations/0008_answer_bank.sql` | Adds answer_bank table | Safe — new table |
| `drizzle/migrations/0009_extended_email_events.sql` | Extends event_type CHECK constraint | Run pre-flight query first |

Pre-flight for 0009:
```sql
SELECT DISTINCT event_type FROM public.application_email_receipts;
```
If only the original 6 types appear, it is safe to apply.

## Git hygiene

- Never force-push — rewriting published history breaks deployments and collaborators.
- Keep `main` in a working state: feature branch → PR → checks pass → merge → deploy → verify.
- Never commit secrets, tokens, or personal data.

## Secrets management

Secrets live in Fly.io (`fly secrets set`) and Supabase Vault. Required variables:

| Variable | Where set | Purpose |
|---|---|---|
| `SUPABASE_URL` | Fly.io | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Fly.io | Server-side admin access |
| `SUPABASE_PUBLISHABLE_KEY` | Fly.io + Vite | Client-side anon key |
| `CRON_SECRET` | Fly.io | Authenticates pg_cron callbacks |
| `AI_API_KEY` | Fly.io + Supabase Vault | Gemini / OpenAI-compatible LLM |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Fly.io | Payments (test mode until merchant onboarding) |

Legacy alias: `LOVABLE_CRON_SECRET` is still accepted as a fallback until the owner sets `CRON_SECRET`.

## Drizzle migrations

Run locally with:
```sh
DATABASE_URL=<your-direct-connection-url> bun drizzle-kit push
```

The `drizzle.config.ts` reads `DATABASE_URL` (preferred) with fallback to the legacy `LOVABLE_DB_MIGRATION_URL`.

## Code ownership

All files in this repository are owned by the project. Files previously marked
"automatically generated" may be edited freely.

## Skill and tool routing

Detailed routing rules live in `CLAUDE.md`. Short summary for agents:

- **Code changes** → run `ecc:typescript-reviewer` (TS) or `ecc:react-reviewer` (TSX) after every edit.
- **Security / server functions** → `ecc:security-reviewer` before committing.
- **New UI pages** → invoke `hallmark` skill first for design quality.
- **Silent failures** → `ecc:silent-failure-hunter` on any new error-handling code.
- **Supabase queries / migrations** → `ecc:database-reviewer`.
- **E2E / browser tests** → Playwright MCP (`.mcp.json`) or `bun run test:e2e`.

Do not mark a code task complete without running the appropriate reviewer.

## Standing rules

- Preserve genuine user data. Never delete real application data.
- RLS on every user table. Internal tables closed to users.
- No paid services and no live payments without the owner's approval.
- No hardcoded personal data, locations or professions.
- No invented jobs, confirmations, revenue or activity metrics.
