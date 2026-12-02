# CareerTrack AI — Claude Code Instructions

## Skill and agent routing

Automatically apply the most relevant skill or agent for each task type. Do not ask which to use.

### Code quality

| Task | Use |
|---|---|
| Any code change to `.tsx`/`.ts` files | `ecc:typescript-reviewer` agent (after writing) |
| React components (`.tsx`) | `ecc:react-reviewer` agent |
| SQL, Drizzle migrations, Supabase queries | `ecc:database-reviewer` agent |
| Security-sensitive code (auth, server fns, payments) | `ecc:security-reviewer` agent |
| Dead code / unused imports | `ecc:refactor-cleaner` agent |
| Silent failures / swallowed errors | `ecc:silent-failure-hunter` agent |
| Performance bottlenecks | `ecc:performance-optimizer` agent |
| Accessibility issues | `ecc:a11y-architect` agent |
| General code review on a diff or PR | `/code-review` skill |
| Simplification of changed code | `/simplify` skill |

### UI and design

| Task | Use |
|---|---|
| New page or feature design | `hallmark` skill (`/hallmark`) OR `/impeccable shape` |
| Design quality critique (heuristic) | `/impeccable critique [target]` |
| Design audit (a11y, perf, responsive) | `/impeccable audit [target]` |
| Polish before shipping | `/impeccable polish [target]` |
| UI slop removal | `/unslop` (CC-BY-4.0 — attribute Damir Sokolovsky in commercial docs) or `/ponytail-review` |
| Resume/cover-letter copy | `/humanizer` skill |
| Engineering team review (CEO, EM, QA, security) | `/gstack` skill |

### Testing

| Task | Use |
|---|---|
| Write new unit tests | `ecc:tdd-guide` agent |
| Run E2E browser tests | Playwright via `.mcp.json` MCP |
| Test coverage audit | `ecc:test-coverage` skill |
| Accessibility E2E | `ecc:e2e-runner` agent (axe-core) |

### Architecture and planning

| Task | Use |
|---|---|
| Feature architecture | `ecc:architect` or `ecc:code-architect` agent |
| Implementation plan | `ecc:planner` agent OR `/writing-plans` (Superpowers) |
| Database schema design | `ecc:database-reviewer` agent |
| Test-driven development | `/test-driven-development` (Superpowers) |
| Systematic debugging | `/systematic-debugging` (Superpowers) |
| Dispatching parallel agents | `/dispatching-parallel-agents` (Superpowers) |
| Finishing a branch before PR | `/finishing-a-development-branch` (Superpowers) |
| Verifying work before shipping | `/verification-before-completion` (Superpowers) |

### CareerTrack-specific skills (in `plugins/careertrack-dev/`)

These skills encode this project's conventions and security constraints:

| Skill | Purpose |
|---|---|
| `ct-dev` | Stack patterns, conventions, createServerFn / RLS rules |
| `ct-schema` | Supabase schema, migration patterns, 11 migration history |
| `ct-testing` | Vitest + Playwright conventions, no-mock-DB rule |
| `ct-ai` | AI integration guards, cost awareness, quota enforcement |
| `ct-security` | Security checklist: RLS, injection, auth, payments |
| `ct-roadmap` | Current ROADMAP state for planning context |

Register the plugin: `claude plugin install careertrack-dev@careertrack-dev` (from project root).

## Standing rules

- **Never** use `any` in new code without a type comment explaining why.
- **Never** suppress TypeScript errors with `@ts-ignore` or `as any` without documenting the constraint.
- **Always** handle `.error` from Supabase query results.
- **Always** show loading and error states in React components that use `useQuery`.
- **Never** commit secrets, API keys, or personal data.
- **Never** run DB migrations without owner approval (see AGENTS.md).
- RLS on every new user table. See `ct-security` skill for checklist.
- Use `createServerFn().middleware([requireSupabaseAuth]).validator(z.object(...))` for all server functions.

## Installed resources

| Resource | Type | Status | Invoke |
|---|---|---|---|
| ECC (`ecc@ecc`) | Plugin | Active | Agent tool with `ecc:*` agent type or `/skill` |
| AWS-core | Plugin | Active | Skill tool with `aws-*` skill names |
| Superpowers (`superpowers@superpowers-dev` v7.0.2) | Plugin | Active | `/systematic-debugging`, `/test-driven-development`, `/writing-plans`, `/verification-before-completion`, 11 more |
| Unslop (`unslop@heydamir`) | Plugin | Active | `/unslop` — CC-BY-4.0: attribute Damir Sokolovsky in commercial docs |
| Ponytail (`ponytail@ponytail` v5.3.3) | Plugin | Active | `/ponytail-review`, `/ponytail-audit` |
| Hallmark | Skill | Active | `/hallmark` |
| Humanizer | Skill | Active | `/humanizer` |
| gstack | Skill | Active | `/gstack` |
| Impeccable (v4.12.0) | Project skill + hooks | Active | `/impeccable [command]` — run `/impeccable init` first to create PRODUCT.md |
| Playwright | MCP + npm | Active | `.mcp.json` MCP + `bun run test:e2e` |
| careertrack-dev | Local plugin | Needs `claude plugin install` | Skills prefixed `ct-` |

## Resources needing owner manual install

Run these commands once from a terminal with the Claude CLI logged in:

```sh
# Superpowers — systematic dev methodology
claude plugin marketplace add obra/superpowers
claude plugin install superpowers@superpowers

# Ponytail — code simplification review
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail

# Unslop — UI slop removal (CC-BY-4.0: attribute Damir Sokolovsky)
claude plugin install unslop --marketplace heydamir/unslop

# Humanizer — truthful, non-AI-sounding text
npx skills add blader/humanizer -g

# gstack — virtual engineering team
npx skills add garrytan/gstack -g

# Impeccable — 62 deterministic UI rules
npx impeccable install && npx impeccable init

# careertrack-dev plugin (from Trackv project root)
claude plugin install careertrack-dev@careertrack-dev
```

After running installs, restart Claude Code.

## Project context

- **Stack**: React 19, TanStack Start v1, Supabase, Drizzle ORM, Bun, Vitest, Playwright
- **Auth**: Supabase Auth + RLS. Server functions always call `requireSupabaseAuth` middleware.
- **AI**: `aiConfig()` reads `AI_API_KEY`, `CAREERTRACK_AI_MODEL`, `AI_API_URL` env vars. No hardcoded model names.
- **Tests**: `bun run test` (Vitest unit tests), `bun run test:e2e` (Playwright E2E).
- **Migrations**: 14 migrations in `drizzle/migrations/`. Migrations 0006–0013 pending owner application. See `docs/MIGRATION_SAFETY.md`.
- **Deployment (web app)**: Fly.io (`fly.toml`). `fly deploy --app careertrack-rgk` (owner action).
- **Deployment (worker)**: Fly.io (`fly.worker.toml` + `Dockerfile.worker.fly`). `fly deploy --config fly.worker.toml --app careertrack-rgk-worker`. Requires `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` secrets on the worker app. Runs independently of the laptop.
- **Job discovery engine**: `job_sources` table (user-registered ATS boards) → `fetchGreenhouseJobs/fetchLeverJobs/fetchAshbyJobs` in `src/lib/scrapers/job-board.ts` (public JSON APIs, no scraping) → `job_matches`. Crawlee/Playwright used for single-URL custom career pages via `scrapeWithFallback` / `scrapeWithPlaywright`.
- **Scraper chain** (single-URL fallback): crawlee (CheerioCrawler) → crawl4ai (Python, local only) → scrapling → scrapy. Use `scrapeWithPlaywright()` for JS-heavy ATSes (Workday, iCIMS, Taleo). Crawlee is first on Fly.io since Python adapters are not installed there.
