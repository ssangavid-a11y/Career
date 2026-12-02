# Owner Actions Required

Actions that only the project owner can take. Claude cannot complete these.
All PRs (#2–#5) are already merged. This file covers what remains for production launch.

---

## PRIORITY 1 — Credential Rotation (REQUIRED before production launch)

Credentials exposed in earlier chat sessions must be rotated before the app goes live.

### A. Supabase Service Role Key
1. Supabase Dashboard → Project Settings → API
2. Click **Reset** next to the `service_role` key
3. Update the new key in Supabase Vault: Dashboard → Edge Functions → Manage Secrets → `supabase_service_role`
4. Update in Fly.io after deploying: `fly secrets set SUPABASE_SERVICE_ROLE_KEY=<new-key> --app careertrack-rgk`

### B. Razorpay Test Keys
1. Razorpay Dashboard → Settings → API Keys → Generate Test Key
2. Update in Supabase Vault: keys `razorpay_key_id` and `razorpay_key_secret`

### C. Gemini API Key (if using AI features)
1. Google AI Studio → API Keys → Delete old key → Create new key
2. After deploying: `fly secrets set AI_API_KEY=<new-key> --app careertrack-rgk`

---

## PRIORITY 2 — Database Backup (before applying migrations)

Supabase provides automated daily backups on all plans (last 7 days).
To download a manual backup before migrations:
1. Supabase Dashboard → Project Settings → Database → Backups
2. Click **Download** on the latest backup
3. Keep it locally before running any migration

---

## PRIORITY 3 — Apply 4 DB Migrations (in order)

Apply these in the Supabase SQL editor (Dashboard → SQL editor → New query).
Run them IN ORDER. Each is additive — no existing data is modified.

### Migration 1 — Fix location_type constraint
**File:** `drizzle/migrations/0006_location_types.sql`
**Risk:** Low — migrates 'chennai' rows to 'local', widens CHECK constraint.
Verify: `SELECT DISTINCT location_type FROM applications;`

### Migration 2 — pgvector semantic matching
**File:** `drizzle/migrations/0007_pgvector.sql`
**Risk:** Low — adds nullable columns, vector extension, IVFFlat index.
Verify: `SELECT column_name FROM information_schema.columns WHERE table_name = 'job_matches' AND column_name = 'embedding';`

### Migration 3 — Screening answer bank
**File:** `drizzle/migrations/0008_answer_bank.sql`
**Risk:** Low — new table only.
Verify: `SELECT table_name FROM information_schema.tables WHERE table_name = 'answer_bank';`

### Migration 4 — Portfolio Studio schema
**File:** `docs/PORTFOLIO_SCHEMA.md` (SQL inline — copy the SQL block)
**Risk:** Low — two new tables (portfolio_profiles, portfolio_sections). No existing tables touched.
Verify: `SELECT table_name FROM information_schema.tables WHERE table_name IN ('portfolio_profiles','portfolio_sections');`

---

## PRIORITY 4 — Deploy to Fly.io (Free Tier — $0/month)

The app is configured for Fly.io in `fly.toml` and `Dockerfile`. Uses the existing
`careertrack-rgk` app (hostname: **https://careertrack-rgk.fly.dev**).

**Step 1 — Push the latest main branch to GitHub:**
```bash
git push origin main
```

**Step 2 — Set runtime secrets on Fly.io:**
```bash
fly secrets set \
  SUPABASE_URL="https://xrejqifkoyqtencnudni.supabase.co" \
  SUPABASE_PUBLISHABLE_KEY="sb_publishable_b_i5QSdCFukt63VzO5ygSA_z3KCsMQ7" \
  --app careertrack-rgk
```
Add optional AI key if you have one:
```bash
fly secrets set AI_API_KEY="<your-gemini-or-openai-key>" --app careertrack-rgk
```

**Step 3 — Deploy:**
```bash
fly deploy --app careertrack-rgk
```
First deploy takes 3–5 minutes (Docker build + push). Watch progress with `fly logs --app careertrack-rgk`.

**Step 4 — Add Fly.io URL to Supabase Auth redirect URLs:**
Supabase Dashboard → Auth → URL Configuration:
- Site URL: `https://careertrack-rgk.fly.dev`
- Redirect URLs: add `https://careertrack-rgk.fly.dev/auth`

**Cost:** 1 × shared-cpu-1x 256MB VM = within Fly.io free tier allowance. $0/month.

### Alternative: Keep Vercel (Pro required for commercial use)
Set `NITRO_PRESET=vercel` in Vercel environment variables. The build still works.
Vercel Pro = $20/month. Vercel Hobby is not permitted for commercial use.

---

## PRIORITY 5 — Post-deploy Verification

After first successful deploy:
1. Open https://careertrack-rgk.fly.dev — landing page should load
2. Sign in with Google — OAuth redirect should land on `/auth` then dashboard
3. Open `/jobs` — 8,000+ jobs should load
4. Open `/autopilot` — resume upload and job matching should work
5. Open `/portfolio` — portfolio editor should load
6. Try DOCX export from Resume Studio
7. Run `fly logs --app careertrack-rgk` and check for errors

---

## Other Owner Actions

### Gmail OAuth Credentials
The Gmail Career Inbox requires OAuth client credentials in Supabase Vault:
- `gmail_oauth_client_id` — from Google Cloud Console → Credentials
- `gmail_oauth_client_secret` — same

### Chrome Web Store ($5 one-time)
Browser extension is built. To publish:
1. Register at chrome.google.com/webstore/devconsole ($5 one-time)
2. `bun run build:extension` to generate ZIP
3. Upload and submit for review (1–3 days)

### Google OAuth Verification for Gmail Scope
The app uses `gmail.readonly` (restricted). For public users beyond your test list:
1. Add test users in Google Cloud Console → OAuth consent screen
2. For public launch: submit for restricted scope verification (Google's paid security assessment)

### Razorpay Live Keys (when ready to accept payments)
Currently in test mode. **Do not activate without explicit approval.**
- Replace test keys with live keys in Supabase Vault
- Confirm webhook HMAC secret is rotated

### Complete Razorpay Test Checkout (verify billing works)
1. Open `/pricing` in the app
2. Click "Get Pro" → use Razorpay test card `4111 1111 1111 1111`
3. Verify subscription granted

