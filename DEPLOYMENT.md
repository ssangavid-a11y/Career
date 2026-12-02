# CareerTrack AI — Deployment Guide

> Platform: **Fly.io** (application) + **Supabase** (database, auth, edge functions)
> App name: `careertrack-rgk`

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 20 | https://nodejs.org |
| Bun | ≥ 1.1 | `curl -fsSL https://bun.sh/install \| bash` |
| Fly CLI | latest | `curl -L https://fly.io/install.sh \| sh` |
| Supabase CLI | latest | `npm i -g supabase` |

---

## 1. Environment variables

Create `.env` from the example:

```bash
cp .env.example .env
```

Required variables:

```env
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # server-side only
```

Optional (user-provided AI):

```env
OPENAI_API_KEY=sk-...        # optional — user provides via Settings
GEMINI_API_KEY=...           # optional — user provides via Settings
RAZORPAY_KEY_ID=...          # activate billing only when ready
RAZORPAY_KEY_SECRET=...
```

---

## 2. Local development

```bash
bun install
bun run dev          # starts at http://localhost:3000
bun run test         # run 385 Vitest tests
bun run build        # production build
```

---

## 3. Supabase setup

### 3a. Apply pending migrations

Open Supabase SQL editor and run these migrations **in order**:

```
drizzle/migrations/0006_location_types.sql     # location enum types
drizzle/migrations/0007_pgvector.sql           # pgvector extension + embeddings
drizzle/migrations/0008_answer_bank.sql        # screening answer bank
docs/PORTFOLIO_SCHEMA.md (SQL section)         # Portfolio Studio tables
```

### 3b. Edge functions

Edge functions are deployed automatically via Supabase CLI:

```bash
supabase functions deploy discover-jobs
supabase functions deploy gmail-sync
```

### 3c. pg_cron scheduled jobs

After applying migrations, enable scheduled job discovery:

```sql
-- Run every 15 minutes
SELECT cron.schedule('job-discovery', '*/15 * * * *', 
  $$SELECT net.http_post(
    url := current_setting('app.edge_function_url') || '/discover-jobs',
    headers := '{"Authorization": "Bearer ' || current_setting('app.anon_key') || '"}'::jsonb
  )$$
);
```

---

## 4. Fly.io deployment

### 4a. Authenticate

```bash
fly auth login
```

### 4b. Set secrets

```bash
fly secrets set \
  VITE_SUPABASE_URL="https://<project>.supabase.co" \
  VITE_SUPABASE_ANON_KEY="<anon-key>" \
  SUPABASE_SERVICE_ROLE_KEY="<service-role-key>" \
  --app careertrack-rgk
```

### 4c. Deploy

```bash
fly deploy --app careertrack-rgk
```

Expected output: `Visit your newly deployed app at https://careertrack-rgk.fly.dev`

### 4d. Verify

```bash
fly status --app careertrack-rgk
fly logs --app careertrack-rgk
```

---

## 5. Post-deployment checklist

- [ ] Application loads at https://careertrack-rgk.fly.dev
- [ ] Sign in with Google OAuth works
- [ ] Dashboard shows real data (not loading spinners)
- [ ] Job Discovery edge function running (check Supabase logs)
- [ ] Gmail sync works (requires user to connect Gmail)
- [ ] 4 pending DB migrations applied
- [ ] Credentials rotated (Supabase service role key, Razorpay, Gemini)

---

## 6. Configuration files

| File | Purpose |
|------|---------|
| `fly.toml` | Fly.io app configuration (HTTP, regions, scaling) |
| `Dockerfile` | Multi-stage Node.js build |
| `vite.config.ts` | Vite + TanStack Start + Nitro config (`NITRO_PRESET=node-server`) |
| `.env.example` | Environment variable template |
| `supabase/config.toml` | Supabase local dev config |

---

## 7. Environment presets

```bash
# Fly.io (default — node-server preset)
NITRO_PRESET=node-server fly deploy

# Vercel (alternative)
NITRO_PRESET=vercel vercel deploy

# Docker (any host)
docker build -t careertrack .
docker run -p 3000:3000 --env-file .env careertrack
```

---

## 8. Known blockers (owner must action)

| Blocker | Action required |
|---------|----------------|
| `fly deploy` not run | Run `fly deploy --app careertrack-rgk` |
| Supabase migrations pending | Apply 4 migrations in Supabase SQL editor |
| Credentials exposed in git | Rotate: Supabase service role key, Razorpay keys, Gemini key |
| Google OAuth verification | Submit OAuth consent screen to Google for production |

See `OWNER_ACTIONS.md` for the full list with priority order.

---

## 9. Fly.io Cost and Free Tier Review

### Free tier (Fly.io Hobby — no credit card required to start)

| Resource | Free allowance | CareerTrack usage |
|----------|---------------|------------------|
| Shared CPU VMs | 3 × shared-cpu-1x (256 MB RAM) free | 1 VM for the app server |
| Outbound data | 160 GB / month free | Typical SaaS: well under 10 GB/month |
| IPv6 | Included | ✅ |
| IPv4 (dedicated) | $2/month per shared IPv4, or use Fly Anycast | Use Anycast to avoid cost |
| Persistent volumes | 3 GB free | App is stateless (Supabase holds data) — 0 GB needed |
| Edge caching | Not included in free tier | Not required |

**Estimated monthly cost at hobby scale (< 500 users): $0 – $2/month**
- If you need a dedicated IPv4 address: +$2/month
- Scale to 2 replicas for HA: +$0 (within 3 VM free allowance)

### Paid tier trigger points

| Event | Likely cost |
|-------|------------|
| > 160 GB outbound data/month | $0.02/GB over limit |
| > 3 VMs running simultaneously | $1.94–$7.70/month per VM |
| Performance VMs (performance-1x) | $7.70/month each |
| Fly Postgres (if migrating from Supabase) | $0 for 1 GB free, $0.15/GB/month after |

### Recommendation

CareerTrack runs stateless on a single VM — Supabase handles all storage and auth. The free tier is sufficient for MVP and early growth. The only potential cost is a dedicated IPv4 address ($2/month) if Fly Anycast IPv6 routing is not acceptable.

**No action needed until sustained > 500 DAU or > 160 GB/month outbound traffic.**

### Cost monitoring

```bash
# Check current usage
fly status --app careertrack-rgk
fly logs --app careertrack-rgk

# View billing in dashboard
# https://fly.io/dashboard/personal/billing
```
