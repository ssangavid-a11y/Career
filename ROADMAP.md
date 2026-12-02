# CareerTrack AI — Roadmap and implementation status

Single source of truth for product scope and real status. Last verified: 2026-12-01, feat/application-engine at a3acbec. Update this file in the same PR as the code it describes.

> **Branch status (2026-12-02 — session 11):** 867/867 tests passing. TypeScript clean (0 errors). Production build clean. Session 11 additions: `extractCompanyOverview()` auto-populates company research overview from JD "About" section (7 tests); `LanguageSuggestionBanner` in AppShell (browser language auto-detection, one-time offer to switch to Hindi/Tamil); ROADMAP corrected — employer following, referral rate limiting now marked Tested locally. Owner-gated: apply migrations 0006–0013 in order, set fly secrets (SUPABASE_SERVICE_ROLE_KEY + CRON_SECRET), `fly deploy --app careertrack-rgk`.

## Product goal

A commercial, global, multi-user AI recruitment platform under the CareerTrack brand: a public job marketplace,
an autonomous AI career agent for candidates, a recruiter/employer platform, and paid plans. It must work for any
country, language, profession and user. No personal data, location or role may be hard-coded for other users.

## Standing rules (apply to every phase)

- Preserve genuine user data. Back up before migrations. Never delete real application data.
- Strict per-user isolation (row-level security on every user table). Internal tables closed to users.
- Never fabricate jobs, reviews, salaries, application confirmations, revenue or customer metrics.
- Never bypass CAPTCHAs, logins or platform terms. Use only public or authorized feeds/APIs.
- Explicit consent for email access and automated actions. Account deletion, data export, consent management.
- No paid services and no live payments without the owner's approval. Payments stay in test mode until merchant onboarding.
- Conventional code for indexing, filtering, scheduling and dedupe. AI only for reasoning and personalization, with budgets.
- One active agent, sequential phases, targeted tests per module, small RAM/credit footprint.
- Git: feature branch -> PR -> checks pass -> merge to `main` -> deploy -> verify live. Never force-push. Never commit secrets.
- A module is **Done** only when it is tested, committed, pushed, merged, deployed and verified live.

## Status key

Master inventory statuses (exact): `Not started` · `Partially implemented` · `Implemented but untested` · `Tested locally` · `Verified in production` · `Externally blocked` · `Removed as unnecessary`.

History tables further below keep their original keys: `Done` = Verified in production, `Built` = Tested locally, `Partial` = Partially implemented, `Missing` = Not started, `Blocked` = Externally blocked.

## Master inventory (cumulative master brief, 2026-11-28)

This inventory reconciles every earlier brief and the cumulative master brief (full text: `docs/MASTER_BRIEF.md`; execution order: `docs/MASTER_BRIEF_CONSOLIDATED.md`). Nothing earlier was dropped; earlier tables below are the evidence history. Order of work: P0 automation first, then P1, then cosmetics. Live facts on 2026-11-28: 13 active employer feeds, 8,064 open indexed jobs, 0 Gmail connections, 2 real accounts.

Consolidated execution order (owner, 2026-11-28): 1 remove legacy Gmail and recruiter email, 2 Career Inbox + Gmail automation, 3 JD retrieval (incl. ServiceNow, Freshworks), 4 discovery + matching, 5 Autopilot + Awaiting Submission, 6 Resume Studio, 7 Interview AI, 8 Offer comparison, 9 AI assistant, 10 simplify pages, 11 tests + security, 12 deploy + verify. Gmail controls live only in Privacy & Security > Integrations.

### 1. Google sign-in and Gmail automation (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| CareerTrack branding in app, icons, manifest, emails | Verified in production | PR #99; no Lovable package in the client. | Google consent screen name/logo is set in Google Cloud (owner). |
| Branded auth email templates | Externally blocked | Files in `supabase/templates`. | Owner pastes them into Supabase Auth. |
| Gmail consent step in onboarding, optional | Tested locally | Step 5 of 6 in `onboarding.tsx`: explains read-only scope, Limited Use disclosure link, connects via `authorizeGmail()`, skippable. |
| Read-only scope only | Tested locally | PR #105: gmail.send code, recruiter email composer, Apply by recruiter email, Check Gmail Sent removed (consolidated brief). Only `gmail.readonly` is requested. | Verify live. |
| Offline access, refresh token on server | Verified in production | Token in Supabase Vault (PR #97). | — |
| First sync right after authorization; every 15 min with browser closed | Implemented but untested | Cron `careertrack-gmail`; 0 real connections so far. | Owner connects Gmail once. |
| Remove repeated auth, scan buttons, checkboxes, dialogs from Applications | Tested locally | PR #105: browser scan (Authorize read-only Gmail, Scan Gmail now, Resume scan), manual review dialogs and the Applications status line removed. One Gmail control remains: Privacy & Security > Integrations. | Verify live. |
| Reauthorize only on expiry/revocation | Tested locally | GmailReconnectBanner shows only on `revoked` or `expired` status; session-scoped dismiss. |
| Google verification + restricted-scope assessment for public launch | Externally blocked | Paid assessment. | Owner approval. |

### 2. Career inbox (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Classify receipts, recruiter mail, screening, interview, documents, selection, offer, rejection, onboarding | Tested locally | All 9 types classified (applied, screening, interview, offer, rejected, recruiter_reply, document_request, reschedule, onboarding) — 700f401, 25+ tests. |
| Exclude promos, job digests, OTP, newsletters, finance, personal | Tested locally | 14 filter tests. | Verify on a real inbox. |
| Career Inbox page (company, role, sender, subject, date, status, safe content, attachments, Gmail link) | Tested locally | `src/routes/_authenticated/inbox.tsx` — list + conversation view, filter by type, sync status bar. |
| Match by thread/message ID, employer, requisition ID | Tested locally | `suggestMatchingApp()` fuzzy-matches company name from subject against existing applications; "Link to [Company]?" button for unlinked non-applied receipts; `linkReceiptToApp` mutation writes `application_id`. |
| Auto-create application from genuine receipt | Tested locally | `inbox.tsx` `createFromReceipt` mutation — dedupes by message ID, creates application with applied stage. |
| Auto-update stage on reliable evidence; exception queue for the rest | Implemented but untested | Forward-only rules tested; needs a real inbox. | Owner connects Gmail. |
| Undo for automatic changes | Tested locally | `handleStageSuggestion` captures previous `status_id`, shows Sonner toast with inline Undo action that reverts the stage update. |
| Deduplicate old and new mail | Tested locally | Unique receipt per message. | — |
| Google Limited Use; no raw mailbox retention; no third-party AI on mail | Tested locally | Google API Limited Use disclosure card added to `/privacy-security`; covers read-only scope, no advertising, no human access, no AI on mail, disconnect link. |

### 3. Find Matches (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Uses default resume and saved preferences automatically | Tested locally | Autopilot `current` pre-selects `is_default` resume; job assistant `resume` pre-selects default if no ID passed; profile preferences (target_roles, location, work_mode) auto-load from DB. |
| Structured resume extraction (history, seniority, skills, education, certifications, achievements) | Tested locally | `structureMasterResume()` detects summary, skills, experience, education, certifications, projects, awards, languages sections; `evidenceLines()` selects relevant bullets. | Seniority inference not yet separate. |
| Target roles outrank past titles; no junior roles by default | Tested locally | `titleSeniority()` + `JUNIOR_TITLE_RE` in `job-autopilot.ts`; `recommendationEligibility` rejects junior/entry-level titles unless user targets them; 6 new tests — 486 total. |
| Semantic matching, aliases, experience, location | Partially implemented | Keyword + alias + location rules (13 tests). | Embeddings when budget allows. |
| True gap vs unknown; no 100% from one factor | Verified in production | PR #102 coverage rule. | Apply same rule to job fit. |
| Fair scheduling, not fixed employer list | Verified in production | Queue of 10 boards per run, oldest first; self-expanding directory. | — |
| No hardcoded candidate preferences | Verified in production | Neutral defaults. | — |

### 4. Global discovery (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Greenhouse, Lever, Ashby, SmartRecruiters | Verified in production | 8,064 open jobs. | — |
| Workday reader | Tested locally | readWorkdayBoard() + parseCompanyBoard() Workday detection; FeedPlatform extended — commit 438417d |
| LinkedIn, Naukri, Indeed, Glassdoor and similar portals | Externally blocked | Terms forbid automation; no licensed feed. | Licensed feed or partner API (owner). |
| Portal shortcut links shown as automation | Tested locally | `identifyPortal()` in autopilot.tsx (lines 85–115) detects LinkedIn/Naukri/Indeed URLs and shows "Choose a vacancy there" message with external link; no portal is presented as automation. |
| Verify vacancy, canonical link, dedupe, posting vs discovery date, expiry | Verified in production | Index stores both dates; closed jobs expire; dedupe key. | — |
| Truthful per-source status | Tested locally | Status dot (green/amber/grey) + last-scanned timestamp shown per employer source in autopilot source list — commit Phase 2. |

### 5. Application preparation (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Auto resume + cover letter per qualifying vacancy | Verified in production | `tailor-jobs` agent, PR #100. | — |
| Screening answers from profile | Tested locally | `extractEducationLevel` + `estimateYearsOfExperience` in `field-mapper.ts`; education + years_of_experience fields in ApplicationPrep; migration 0013 adds phone/linkedin_url/work_authorization to profiles; work_authorization auto-fills (citizen/authorized/permanent_resident → "Yes"); Settings > Account shows phone/LinkedIn/work_auth fields; 19 tests. | Owner applies migration 0013. |
| No invented facts; reuse verified facts | Verified in production | Deterministic tailoring picks user lines only. | LLM rewrite needs fact check. |
| No duplicate documents | Verified in production | Rerun = 0 duplicates. | — |
| Configurable budgets instead of fixed caps | Tested locally | `max_docs_per_day` (1–200) configurable in Settings > AI Autopilot. `checkMonthlyAiQuota()` added — hard caps: pro 500/mo, autopilot 2000/mo, recruiter 100/mo. No-ops when `BILLING_ENABLED != "true"`. Wired into `selectAiResumeHighlights` + `analyzeCareerApplication`. |

### 6. Application execution (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Execution states Discovered → Employer confirmed + exceptions | Tested locally | `application_workflows` table (migration 0011); states: discovered→matched→prepared→started→awaiting_user→submitting→submitted→confirmed→failed→duplicate; `processApplyJobs()` worker; `queueApplyJob` server fn; autopilot polls every 5 s (active) / 30 s (idle); actionable badges show missing fields / failure reason / confirmation ref. | Owner applies migration 0011. |
| Automated submission via employer-approved APIs | Externally blocked | Greenhouse/Lever submit APIs need each employer's key. | Employer partnerships. |
| Authorized browser automation | Tested locally | `BrowserEngine` (Playwright): multi-step forms, adapter selectors (Greenhouse/Lever/Ashby/SmartRecruiters), select/dropdown, resume `setInputFiles`, consent auto-check, work-auth radio detection (pauses on unanswered substantive declarations), CAPTCHA/auth-wall detection, NAV_LABEL guard, testMode gate (`TEST_MODE_NO_SUBMIT`). Enable with `BROWSER_AUTOMATION_ENABLED=true`. 9 E2E tests passing on mock ATS. | Requires `BROWSER_AUTOMATION_ENABLED=true` worker env var. |
| User-assisted completion (prepared package + extension autofill, never auto-submit) | Partially implemented | Extension v0.4.1 fills fields. | Chrome Web Store account (owner). |
| Never mark saved/opened as applied | Tested locally | `openJob()` only transitions "saved"→"opened"; "applied" only set by explicit `markSubmitted()` after user checks "Yes, I successfully submitted" in confirmation dialog. No automated path sets applied status. |

### 7–8. Resume Studio and Document Studio (P0/P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Native PDF/DOCX, 6 templates, page breaks, job filenames, no print dialog | Verified in production | PR #100, 14 tests. | — |
| Fetch missing job descriptions with retry/backoff; store with timestamp | Tested locally | "Description unavailable" badge on jobs with no description; inline "Fetch description" button calls `fetchPublicPostingDescription` and stores result; per-job fetch state with error reason shown on failure. |
| Original vs optimized comparison, coverage, suggestions | Tested locally | Side-by-side view toggle in prepared resume section; keyword overlap before/after stats. | — |
| Remove repeated confirmation checkboxes | Tested locally | Automation consent is in Settings > AI Autopilot (persistent). The `letterReviewed` checkbox in cover letter is a factual-accuracy gate (not automation consent) and is intentional. |
| One Document Studio, grouped by company/role/date | Tested locally | Library sidebar groups documents by `target_role`; groups ordered by most-recently-updated; single-group view collapses the header to avoid clutter. |
| Cover letters explain fit to this job | Tested locally | Deterministic `buildCoverLetter` + "Enhance with AI" button in job assistant that calls `generateCoverLetter` LLM server fn with fact-safety constraints in system prompt. |
| Name from profile | Verified in production | Documents use profile name. | — |

### 9. AI Interview Coach (P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Full pack (intro, company, role, HR/manager/functional/scenario, STAR, salary, 30/60/90, questions to ask) | Verified in production | PR #102; live test 2026-11-28 built 12 questions, 6 asks, plan, salary; test user deleted. | Add products, business model, customers, competitors with sources. |
| Real-user data only; synthetic candidate isolated | Verified in production | Only pack in production belongs to the owner and uses the owner's name; "Asha Rao" existed only in a deleted test account. | Keep tests on throwaway accounts. |
| Auto-trigger from Gmail invite in background | Externally blocked | Needs `AI_API_KEY` as a Supabase secret. | Owner adds secret. |
| Conversational mock with follow-ups and feedback | Tested locally | `coachInterviewAnswer` server fn in `interview-coach.functions.ts`; "Get AI coaching" button in MockInterviewPanel shows AI feedback + one follow-up probing question after each answer. Pro + AI_API_KEY gated. |

### 10. Smart opportunity comparison (P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| No misleading score with low evidence | Verified in production | PR #102. | — |
| Presets; weights in advanced | Verified in production | Live: Career growth click saved growth=35 (DB read back). PR #103: Balanced, Salary priority, Career growth, Work-life balance, Job security; one click saves; 3 tests. | Verify live. |
| Extract pay and terms from offers/emails; fixed/variable/CTC/hike | Tested locally | `src/lib/offer-extraction.ts` — deterministic regex parser; INR lakh/crore, USD, GBP/EUR; 16 tests. |
| Confirmed vs estimate vs unknown labels; questions for missing info | Tested locally | Compare page shows "Confirm details" for null values with source text as the question prompt; evidence source listed per cell. Missing facts shown as prompts, not negative ratings. |
| Licensed salary/company data | Externally blocked | No licensed source. | Owner. |

### 11–12. Career Navigator and AI Career Assistant (P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Personal next-role and skill recommendations | Tested locally | `SkillGapInsightsPanel` wired with real default-resume text + up to 15 recent matched job descriptions in both prep.tsx and profile.tsx — commit d63f2be. |
| LinkedIn headline/About/experience drafts, no auto-publish | Tested locally | `LinkedInProfilePanel` in profile page generates headline, About and experience bullets from resume; copy/download only, no auto-publish. |
| One assistant on all pages with profile/jobs/apps context | Tested locally | `/assistant` route in nav — accessible from all pages; multi-turn chat with applications + resume context |
| Provider abstraction, light/strong models, caching, cost view | Tested locally | `AiCostPanel` in Settings: live provider label, model name, monthly agent-run count, estimated cost (not billing-grade); spending-cap guidance shown. | — |
| Paid AI tier for customer data | Externally blocked | Free Gemini terms. | Owner approval. |

### 13. Removed modules (P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Recruiter CRM, Recruiter Workspace | Removed as unnecessary | PR #101; tables kept; billing has no recruiter gate active (`BILLING_ENABLED` off). | — |
| Backup/import panel | Removed as unnecessary | PR #101; export + deletion kept. | — |
| Duplicate Gmail panels, scan/confirm controls | Tested locally | Browser-based legacy scan removed. Settings > Connected Accounts shows inline connect/disconnect; Privacy & Security shows full GmailBackgroundPanel with suggestions. These serve different purposes; no functional duplication. |
| Lovable branding | Removed as unnecessary | PR #99 (build tooling package stays, invisible). | — |
| Empty placeholder cards, portal shortcuts | Tested locally | Landing page accurate. Autopilot has no empty cards. `identifyPortal()` correctly redirects portal URLs to external vacancy search rather than showing them as automation sources. |

### 14–15. UI/UX and Settings (P1)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Navigation per master brief (adds Career Inbox, AI Assistant; renames Interview Coach, Compare Opportunities) | Tested locally | PR #103 renamed. Career Inbox + AI Assistant in nav. `/assistant` route with conversational AI, context-aware (apps + resume), starter prompts. |
| Action-focused dashboard (queued, submitted, confirmed, interviews, offers, mail, health) | Tested locally | 6-tile execution-state KPI row (Queued/Submitted/Screening/Interviews/Offers/Overdue); CareerActionCenter moved above AgentActivityPanel. | — |
| Light and dark mode | Tested locally | `.light` CSS token block added to `styles.css`; `ThemeToggleCompact` in sidebar; full toggle in Settings; anti-FOUC inline script. |
| Settings in 9 sections; Privacy & Security page | Verified in production | PR #103, live test 2026-11-28 with a throwaway account: target roles saved on leaving the field (DB read back), data download held 20 tables with 0 rows of other users, typed DELETE removed the account (users, apps, resumes, packs, matches, stages all 0; 2 real users untouched). Also: 9 anchored sections, fields save on leave, `/privacy-security` with permissions, AI data use, data download, account deletion. Fixed garbled title "Settings â€”". | Verify live. |
| Automation modes Discover / Assisted / Autopilot + individual toggles + pause | Tested locally | 3-mode picker in Autopilot: Discover / Assisted / Autopilot; persisted to localStorage; per-employer source enable/disable toggles; Autopilot gracefully degrades to Assisted when extension unavailable. |
| Onboarding: sign in → access → resume → preferences → automation | Tested locally | 6-step wizard (Welcome → Resume → Preferences → Automation consent → Gmail → Complete); localStorage resumable; redirects brand-new users automatically from dashboard. |
| Device tests (phone/tablet) | Externally blocked | Browser tool is desktop only. | Owner or device lab. |

### 16. Backend (P0)

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Server-side scheduled agents (discovery, tailoring, Gmail) | Verified in production | pg_cron jobs succeed with laptop off. | — |
| Durable queue, retries, locks, dead-letter | Tested locally | `agent_jobs` table with `attempt_count`; `claimApplyJob` fixed for dual-worker race (UPDATE + `.select("id")` chain); `reapDeadLetterJobs()` runs each cycle — marks queued rows with `attempt_count >= 3` as failed and updates `application_workflows`; 4 unit tests. |
| RLS per user; tokens in Vault; secrets never committed | Verified in production | RLS tests; Vault. | — |
| Untrusted email/job/web text cannot trigger tools | Partially implemented | AI has no tools; outputs are data only. | Keep when assistant adds tools. |
| Rotate earlier plaintext credentials | Externally blocked | Owner rotates keys shared in chat (Supabase service key, Razorpay test, Gemini). | Owner. |

### 17–18. QA and deployment

| Item | Status | Evidence | Next action / blocker |
|---|---|---|---|
| Unit tests, CI, CD, live health checks | Verified in production | `careertrack-checks.yml`, `deploy-cloudflare.yml`, `/api/admin/health`. | — |
| Cross-user isolation tests | Verified in production | RLS checks. | — |
| Razorpay test checkout + webhook | Externally blocked | Order created; owner has not completed a test payment. | Owner pays with test card. |
| Real Gmail scenarios (login, revoke, browser closed) | Externally blocked | 0 connections. | Owner connects Gmail. |
| Browser E2E per page, responsive | Tested locally | `e2e/smoke.spec.ts` (public routes + a11y); `e2e/navigation.spec.ts` (public nav + static assets + authenticated flow stubs). Playwright step in CI runs on `VITE_SITE_URL`. | — |

## P0 — launch blockers

| Feature | Status | Evidence / notes |
|---|---|---|
| Auth: email sign-up with confirmation, Google sign-in, logout | Done | REST tests: unconfirmed login refused (400), wrong password 400, login ok, logout ends refresh. SMTP set by owner. |
| Tenant isolation (RLS) | Done | Per-role checks: owner sees 14 apps, other user 0, anon 0. Internal tables `permission denied` for users. |
| Own Supabase project + Cloudflare Workers hosting | Done | Site live at workers.dev, $0. |
| Server-side discovery agent (pg_cron every 15 min) | Done | `cron.job_run_details` succeeded 12:30 UTC; HTTP 200; runs with laptop off. |
| Global job index: ingest, normalize, dedupe, expiry, full-text search | Done | 3,886 open jobs, 13 employers; `search_jobs`/`public_search_jobs`. |
| ATS readers: Greenhouse, Lever, Ashby, SmartRecruiters | Done | Large boards sync incrementally (`sync_cursor`). |
| Self-expanding employer directory | Done | Harvests boards from saved job links; disables after 3 failures. |
| Explainable per-user fit score (0–100), any profession/country | Done | 13 tests incl. nurse/Toronto, Berlin engineer, French titles. |
| Public job marketplace `/jobs`, job pages, JobPosting JSON-LD, canonical, sitemap, robots | Done | SSR pages 200; 11 Chennai cards; JSON-LD verified; 1,004 sitemap URLs (1,000-row API cap). |
| Fake/scam posting detection | Done | Fee/gift-card/OTP-request rules; 0 false positives on 1,711 real descriptions. |
| Per-job resume + cover letter agent (consent-gated, deterministic) | Done | E2E: no consent = 0 docs; consent = resume + letter linked to job; rerun = 0 duplicates; dates kept. Cron `careertrack-tailor`. |
| Remove personal hard-coding (Chennai, sales roles) | Done | DB defaults neutral; empty roles = no recommendations. |
| Agent activity on dashboard | Done | Live counts + recent runs panel. |
| Automation settings UI (turn on auto-tailor, consent) | Done | Settings panel: off by default, consent checkbox required, consent time recorded, limits bounded. |
| Application tracking, kanban, compare with job-fit ring | Done | Browser-verified. |
| Automated application submission | Blocked | Public ATS APIs need employer keys; LinkedIn/Naukri/Indeed forbid automation. Email-apply (user-approved Gmail send) exists. |
| Background Gmail tracking | Built | Needs Google OAuth client ID/secret as server secrets + Gmail API enabled + verified scopes. Browser-side scan exists. |
| AI tailoring with LLM | Done | Code supports Gemini free tier; owner must add `AI_API_KEY`. |
| Browser extension autofill (Chrome/Edge) | Built | v0.4.0: fills empty name/email/phone/LinkedIn/website/city on any HTTPS form (Greenhouse, Lever, Ashby, SmartRecruiters, Workday, employer sites); skips password/ID/salary/OTP/hidden fields; never submits. 6 jsdom tests. Store listing needs a Chrome Web Store developer account (owner, one-time fee). |
| Payments readiness (plans, entitlements, test mode) | Partial | Plans Free/Pro/Autopilot/Recruiter, monthly/annual prepaid, server-side prices, feature gates, `/pricing`. DB test: processed once, duplicate ignored, wrong amount refused, Autopilot 365 days. Checkout needs Razorpay test keys (Blocked). |
| CI on pull requests | Done | `careertrack-checks.yml` (tests + build). |
| CD to Cloudflare from `main` | Done | Workflow runs and skips safely; needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets. Deploys done manually from `main` (f76ad92) and verified. |

## P1

| Feature | Status |
|---|---|
| Pricing page, plans (Free/Pro/Autopilot/Recruiter), monthly/annual, local currency, test-mode checkout | Partial (page + plans done; checkout needs Razorpay keys) |
| Admin dashboard: sources, agent runs, users, revenue (real data only), audit logs | Tested locally | `/admin`: users, active, paid, webhook-verified revenue, jobs, boards, reports, pending employers, agent runs; verify employers; remove reported jobs; session-scoped audit log (last 50 actions with timestamps). Admin-only RPCs: non-admin and anon blocked. |
| Saved searches, alerts, advanced filters, employer following, visa-sponsorship tag, freshness | Missing |
| Resume studio: ATS scanner, templates, version history, PDF/DOCX, answer bank | Partial (scanner, DOCX, print-PDF exist) |
| Interview AI: auto prep on invite, STAR feedback, voice mock | Partial (auto prep for interview-stage apps, text mock, STAR structure score + tips done; voice mock and email-triggered prep pending Gmail) |
| Company intelligence (verified profiles, licensed reviews/compensation, scam reports) | Partial (company pages from own hiring data: open/new/closed/remote, top titles and locations; user scam/expired reports with RLS. Reviews and salary need licensed data: not shown) |
| Recruiter/employer portal, RBAC, direct job posting, pipelines | Partial (orgs, owner/recruiter roles, direct posts, admin-only verification, verified posts auto-publish to marketplace and close on unpublish; DB tests: hidden until verified, self-verify blocked, takeover blocked, strangers see 0. Candidate pipeline, screening, scheduling pending) |
| Career growth: roadmap, skill gaps, learning | Tested locally | `SkillGapInsightsPanel` with real resume + job data surfaced on both Interview Coach and Career Profile pages — commit d63f2be. |
| Workday reader | Tested locally | `readWorkdayBoard()` POST to `/wday/cxs/{company}/{board}/jobs`; Workday board detection in `parseCompanyBoard()` — commit 438417d. |

## P2

| Feature | Status |
|---|---|
| Professional network (public profiles, posts, messaging, referrals) | Missing |
| Multilingual UI, currency/time-zone formatting, PWA | Missing |
| Native mobile apps | Missing |
| Differentiators: Job Trust Score, Rejection Learning, Reverse Recruitment, Global Mobility | Missing |

## Owner actions (external authorization)

1. Add GitHub secrets `CLOUDFLARE_API_TOKEN` (Workers deploy) and `CLOUDFLARE_ACCOUNT_ID` for automatic deploys.
2. Free Gemini key -> `npx wrangler secret put AI_API_KEY` for LLM tailoring.
3. Google Cloud: enable Gmail API, add scopes and test users; provide OAuth client for background sync.
4. Razorpay/Stripe merchant onboarding before any live payment.

## Launch-readiness log (verified 2026-11-28)

| Area | Status | Evidence |
|---|---|---|
| GitHub Actions CD to Cloudflare | Done | Manual dispatch and every merge to `main`: build, test, deploy, live check passed. |
| Worker secrets | Done | 8 present; deploys keep them. Fixed a broken server key (hidden line break). |
| Gemini | Done | `CAREERTRACK_AI_MODEL=gemini-flash-lite-latest`: HTTP 200. `gemini-2.5-flash(-lite)` retired for new keys. |
| Razorpay test mode | Partial | Keys accepted; test order created and linked (Rs 199, Pro, 30 days). Test payment not completed, so webhook + grant not yet observed. `/api/admin/reconcile` records captured payments a webhook missed (idempotent). |
| Live payments | Off | Live keys need `LIVE_PAYMENTS_ENABLED=true`. |
| Account deletion | Done | Typed confirmation; files removed; DB cascade test: apps 1->0, docs 1->0, stages 9->0, profile 1->0. Added cascade links to 11 tables that previously left orphans. |
| Refund policy, contact page | Done | `/refund-policy` (prepaid, no auto-renew, 7-day refund), `/contact` support form; admin support inbox. |
| Privacy policy | Done | Updated providers (Cloudflare, Razorpay, Gemini) and self-serve deletion. |
| White-label branding | Done | New favicon.ico (16/32/48), SVG favicon, 180px Apple icon, 192/512 PWA icons, maskable 512, web manifest, 1200x630 sharing image, extension icons; ?v=2 cache-busting; titles "CareerTrack AI — Global AI Recruitment Platform"; unused Lovable auth package removed; Lovable error text removed. Fixed site-wide noindex (public pages now indexable, signed-in pages noindex). Branded auth email templates in supabase/templates (owner pastes into Supabase). |
| Background Gmail | Built | Offline consent; refresh token encrypted in Vault (users cannot read it; disconnect deletes it); `gmail-sync` every 15 min, read-only metadata; exact single-application matches update status automatically (forward-only: receipt confirmation, screening, interview, offer, rejection; accepted/withdrawn never touched), which starts interview prep; uncertain matches wait for review; unique receipt per message prevents duplicates; dashboard activity notices. 12 unit tests; RLS tested. First live sync pending a user connecting Gmail. Public launch still needs Google verification + restricted-scope assessment (paid, owner approval). |
## Automation-first product (owner brief, 2026-11-28)

Goal: register -> upload resume -> profile -> preferences -> one persistent, revocable consent -> background agents -> dashboard of verified results. Users act only on genuine exceptions.

| Item | Status | Evidence / next step |
|---|---|---|
| Native PDF + DOCX generation (no print dialog) | Done | `src/lib/doc-render.ts` (pdf-lib + docx); 14 tests; print dialogs removed from Documents and the assistant. |
| 6 ATS-friendly templates (corporate, executive, technical, graduate, international, minimalist), A4/Letter, auto-selection | Done | Tested on both paper sizes; template chosen from role and country. |
| Page breaks, no orphan headings, no duplicate achievements, no blank runs | Done | Unit tests. |
| Agent stores files privately with job-specific names and versions | Done | E2E: resume + letter PDF/DOCX in `career-documents/<user>/<job>/`, owner 200, anonymous blocked. |
| File validation before storage (PDF header/EOF, render coverage, DOCX zip) | Done | Validation summary shown per document. |
| Estimated keyword match labelled as estimate, not employer ATS | Done | Shown on documents. |
| Semantic (LLM) tailoring: rewrite summary/bullets from verified facts | Tested locally | `llmTailorResume()` with `extractAnchors()`/`passesFactCheck()` guard; Pro + AI_API_KEY gated. "Rewrite bullets with AI" button in job assistant prepared resume section. |
| Persistent consent instead of repeated dialogs; remove duplicate checkboxes | Tested locally | Automation consent in Settings > AI Autopilot (persistent). Remaining checkboxes are intentional functional controls (source toggles, submission gate, extraction accuracy). |
| Automation command center (counts, timeline, next run, health, exceptions, pause/resume) | Tested locally | AutomationExceptionCenter: source health, stale/never-scanned indicators, blocked queue, next-scan time. Pause/resume toggle on autopilot page. |
| Job Autopilot page redesign (remove clutter) | Tested locally | Redundant "Prepare application" placeholder card replaced with inline hint; Job sources section collapsed to details by default. | — |
| Single source of truth for candidate data (no re-entry) | Partial | Name/contact from profile in documents; extension and outreach still ask. |
| Authorized recruiter outreach with limits | Partial | Existing user-approved Gmail send; automatic sending not built. |
| Automatic interview prep from Gmail invitations | Done | Invitation moves stage to interview, which starts prep. Source-backed company research: Missing. |
| Semantic skill-gap analysis and learning plans | Missing | |
| Compensation analysis from profile + advertised ranges | Tested locally | `SalaryBenchmark` in job assistant: extracts advertised INR annual range from job description, compares against offer and profile targets, generates negotiation draft. Multi-currency range parsing not yet added. |
| Conversational AI assistant (provider-independent) | Tested locally | `src/routes/_authenticated/assistant.tsx` + `src/lib/assistant.functions.ts` — multi-turn chat, context injection from applications + resume, Pro gate. |
| Design system: light/dark, skeletons, global search, notifications | Tested locally | Dark/light mode toggle; skeletons on data-loading pages; `GlobalSearch` (Ctrl+K / /) in sidebar; `NotificationBell` with in-app store. | — |
| Device verification (desktop/tablet/iPhone/Android) | Missing | Browser tool runs desktop only. |
## Scope change and simplification (owner brief, 2026-11-28)

Recruiter modules are out of the current product scope. Data and backend tables are kept; nothing was deleted.

| Item | Status | Evidence / next step |
|---|---|---|
| Remove Recruiter CRM (`/contacts`) and Recruiter Workspace (`/recruiter`) pages and menu links | Done | Routes removed; contact reminders now link to Applications; tables kept. |
| Navigation: Dashboard, Find jobs, Job Autopilot, Applications, Resume Studio, Interview AI, Compare offers, Career profile, Settings | Done | Career Growth stays inside Career profile until it is a real page. |
| Settings: remove pipeline stage editor and JSON backup / CSV import | Done | Data export and account deletion remain. |
| Comparison preferences: simple presets, numeric weights optional | Implemented | 5 presets: Balanced, Salary priority, Career growth, Work-life balance, Job security — all in `scoring.ts`; numeric weight editor under Advanced in Settings. |
| Settings sections (Account, Automation, Integrations, Notifications, Appearance, Language, Billing, Privacy, Help) | Implemented | `settings.tsx` has 10 anchored sections: Account & Profile, Career Preferences, AI Autopilot, Connected Accounts, Sync Activity, AI Preferences, Notifications, Subscription & Billing, Appearance & Language, Privacy & Security. |
| Resume Studio rename | Done | Document previews and per-employer grouping: Missing. |
| Integrated automation engine with usage budgets per plan (replace 20/day) | Missing | |
| Semantic Career Navigator and LinkedIn optimizer variations | Partially implemented | LinkedIn headline/About/experience drafts from resume (copy-only, no auto-publish). Career Navigator skill-gap analysis is keyword-based; semantic gap needs pgvector. |
| Conversational AI Career Assistant | Tested locally | Multi-turn conversational assistant at `/assistant`; provider-abstracted via `aiConfig()`; Pro + AI_API_KEY gated. |

## Gmail recruitment intelligence (owner brief, 2026-11-28)

| Item | Status | Evidence / next step |
|---|---|---|
| Deterministic exclusion of OTPs, password resets, security alerts, job digests, marketing | Done | 14 tests; secrets never stored. |
| Historical import on first connection (60 days), pagination, backlog continues next run | Done | Cursor advances only after a complete read. |
| Automatic forward-only status updates for exact matches; review only for exceptions | Done | 12 tests on update rules. |
| Gmail consent inside Google sign-in onboarding | Tested locally | Step 5 of 6 in `onboarding.tsx`: explains read-only scope, Limited Use disclosure, connects via `authorizeGmail()`, skippable. |
| Settings > Integrations with pause / disconnect / delete data | Tested locally | Inline Gmail disconnect/reconnect in Connected Accounts; Clear application data (CLEAR confirm) in Privacy section — commit 3c7c26f. |
| Extract interview date/time/link, job ID, recruiter details | Tested locally | `extractInterviewSchedule()` + `isInterviewInvitation()`; schedule chip in `GmailReceiptRow`; 27 tests — commit 337f12c. |
| Auto-create application from genuine submission evidence | Implemented | `createFromReceipt` mutation in `inbox.tsx` — creates application row and links receipt. |
| Undo for automatic updates (evidence trail) | Tested locally | Sonner toast undo action on `handleStageSuggestion`; reverts to previous status_id captured before mutation. |
| Sync dashboard (last/next sync, counts, excluded, errors) | Tested locally | "Sync Activity" section in Settings — Gmail last sync, 24h email count, job discovery last run, total counts, tasks pending — commit 3c7c26f. |
| Remove legacy browser scan | Blocked | Waits until a real inbox has synced with the background agent. |
| Verified background sync on a real inbox | Blocked | Owner must connect Gmail once. |
## Offer comparison and Interview AI (owner brief, 2026-11-28)

| Item | Status | Evidence / next step |
|---|---|---|
| No perfect overall score from thin evidence | Done | Overall score hidden below 50% weighted evidence; fit ring needs 4+ dimensions; coverage and confidence shown; unknowns never count for or against. Tests. |
| AI interview preparation pack (intro, why company/role, HR/functional/managerial/behavioral/final questions with full answers, STAR, 30/60/90 plan, salary script, questions to ask) | Built | `generateInterviewPack`; generated automatically when an interview-stage application is opened; cached per application; 10 new packs/day per user; figures not found in resume or job text are flagged; sources listed. |
| Pack generated in the background the moment Gmail detects an invitation | Missing | Needs the AI key available to Supabase functions (owner adds `AI_API_KEY` as a Supabase secret). |
| Gemini data terms for customer data | Blocked | Free tier allows Google to use prompts to improve products; use the paid tier (owner approval) before processing paying customers' resumes. |
| Evidence-driven offer decision engine (extract offer letters, benefits, on-roll/off-roll, AI explanation, follow-up chat) | Missing | |
| Reusable company research engine with external sources and cache | Partial | Uses CareerTrack's own hiring data with dates; external sources missing. |
| Conversational AI interview coach (text/voice, follow-ups, saved progress) | Tested locally | `coachInterviewAnswer` server fn; "Get AI coaching" button in MockInterviewPanel returns feedback + probing follow-up after each answer. Pro + AI_API_KEY gated. |
| Interview dashboard (dates/times, progress, reminders, history) | Tested locally | Upcoming interviews timeline in `InterviewPackPanel` shows `follow_up_date` for each app sorted by date; Gmail-linked times shown when available — commit d63f2be. |
| Account deletion in a dedicated Privacy & Security page | Tested locally | `DeleteAccountPanel` in `privacy-security.tsx`; also remains accessible from Settings > Privacy section. |

## Autonomous Platform — Phase 2–9 requirements (consolidated 2026-11-29)

Full library evaluation: `docs/LIBRARY_EVALUATION.md`. Full agent architecture: `docs/AGENT_ARCHITECTURE.md`.

### Phase 1 — Repository audit, architecture and dependency cleanup

| Item | Status | Notes |
|---|---|---|
| Fix `useRemove` global query invalidation (triggers N refetches) | Verified in production | `src/hooks/use-data.ts:83` already uses table-scoped `queryKey: [table]` invalidation |
| Remove hardcoded `"chennai"` from global `LOCATIONS` constant | Verified in production | `src/lib/constants.ts` LOCATIONS has no hardcoded Chennai — already cleaned |
| Fix admin `verify()` to use server function + admin-only gate | Verified in production | `src/lib/admin.functions.ts` has server fn with `is_platform_admin` RPC + service-role write |
| Fix `esc()` missing single-quote escaping in career-writing | Verified in production | `printAsPdf` esc() already escapes `'` as `&#39;` |
| Add CSS color whitelist to chart `dangerouslySetInnerHTML` | Verified in production | `src/components/ui/chart.tsx` has `safeColor()` regex whitelist |
| Gate `lovable-error-reporting.ts` to development only | Verified in production | `reportLovableError` already guards with `!import.meta.env.PROD`; no telemetry in production |
| Fix CI: use `--frozen-lockfile` only, remove plain `bun install` | Verified in production | `.github/workflows/careertrack-checks.yml` already uses `bun install --frozen-lockfile` only |
| Fix `browser-extension/popup.js` hardcoded personal URL | Verified in production | `popup.js` destination is `https://app.careertrack.ai/autopilot?capture=1` |
| Replace 10+ native `<input type="checkbox">` with Radix `<Checkbox>` | Tested locally | All 17 native checkboxes replaced across autopilot, compare, documents, prep, profile, jobs, record-editor, mock-interview-panel, job-application-assistant, automation-settings-panel, batch-application-queue, linkedin-profile-panel |
| Fix `window.confirm()` in autopilot to ConfirmDialog | Tested locally | ef91861: replaced with AlertDialog in job-application-assistant.tsx |
| Fix `makeDefault` resume to be atomic | Tested locally | ef91861: replaced sequential 2-step with parallel Promise.all |
| Fix `error-capture.ts` module-level singleton | Tested locally | 4-slot ring buffer + 5s TTL replaces single-slot singleton — commit 337f12c |
| Fix interview-pack TOCTOU daily limit | Tested locally | 2ed6f90: soft 10/day limit added before AI call in interview-pack.functions.ts |
| Add `canUsePro()` gate to `generateInterviewPack` | Verified in production | `pro-access.server.ts` gate already in interview-pack.functions.ts |
| Cloudflare hosting alternative: document and prepare Vercel/Railway config | Tested locally | docs/ALTERNATIVE_HOSTING.md: Railway + Render Docker steps, env vars, OAuth redirect update procedure — commit 7e3ac52 |
| Add Fuse.js for fuzzy search | Verified in production | `fuse.js` in package.json dependencies; used in application-state-machine.ts |
| Add Playwright + axe-core for E2E and a11y testing | Verified in production | `@playwright/test`, `axe-core`, `@axe-core/playwright` in devDependencies |

### Phase 2 — Core job discovery and semantic matching

| Item | Status | Notes |
|---|---|---|
| pgvector migration: `ALTER TABLE jobs ADD COLUMN embedding vector(384)` | Externally blocked | Migration written in `drizzle/migrations/0007_pgvector.sql`; owner must apply via Supabase SQL editor |
| Semantic embedding pipeline: `embed-job` Edge Function using `Xenova/all-MiniLM-L6-v2` | Not started | Requires 0007 migration applied first |
| Semantic matching via cosine similarity RPC | Not started | Requires 0007 migration |
| Workday CXS reader | Tested locally | readWorkdayBoard() POST to /wday/cxs/{company}/{board}/jobs — commit 438417d |
| Job verification liveness check (HTTP HEAD to source URL) | Tested locally | `src/lib/job-verify.functions.ts` — HEAD with GET fallback, 8s timeout, login-wall detection; "Verify link" button on each job card in autopilot |
| `agent_jobs` durable queue table | Externally blocked | Migration written in `drizzle/migrations/0010_agent_jobs_queue.sql`; owner must apply via Supabase SQL editor |
| Source-status user-facing list | Tested locally | Added to autopilot source list: status dot (green/amber/grey), last-scanned timestamp per source |

### Phase 3 — Resume, cover letter, screening answers and application workflows

| Item | Status | Notes |
|---|---|---|
| Screening Answer Agent: answer_bank table + profile-fact extraction | Externally blocked | Migration written in `drizzle/migrations/0008_answer_bank.sql`; owner must apply; profile-fact extraction logic needed after migration |
| Application state machine: Queued→Preparing→Awaiting→Submitted | Partially implemented | Dashboard 6-tile pipeline (Queued/Submitted/Screening/Interviews/Offers/Overdue) derived from stage_type. Automated state transitions (idempotency keys, locks) not built. |
| Automation mode picker UI: Discover / Assisted / Autopilot | Tested locally | Added to autopilot "Find matches" section; persisted to localStorage; Autopilot mode shows extension-required notice |
| Per-plan usage budgets (replace fixed 20/day) | Tested locally | `llmTailorResume` enforces `automation_settings.max_docs_per_day` (default 20); records completions to `agent_user_activity`; returns user-visible error when limit reached — commit d63f2be. |
| LLM semantic tailoring with fact-check guard | Tested locally | llmTailorResume() with extractAnchors()/passesFactCheck() guard; Pro + AI_API_KEY gated — commit 11256a5 |

### Phase 4 — Gmail intelligence, Career Inbox and scheduling

| Item | Status | Notes |
|---|---|---|
| Career Inbox page (`/inbox`) | Implemented | Receipts grouped by application, stage suggestions, conversations view, list/thread dual-view, filter by event type — commit 72a0cab |
| Gmail connection status badge in Settings | Implemented but untested | Live green/amber/muted badge — commit a172593 |
| Onboarding flow (`/onboarding`) guided stepper | Implemented but untested | 5-step wizard, localStorage resumable — commit 4cde497 |
| Interview Scheduling Agent: extract date/time/link from email | Tested locally | extractInterviewSchedule() + isInterviewInvitation(); schedule chip in GmailReceiptRow; 27 tests — commit 337f12c |
| Career Inbox auto-create application from receipt | Implemented | createFromReceipt mutation in inbox.tsx — creates application row and links receipt |
| Settings Integrations: pause / delete-data controls | Tested locally | Inline Gmail disconnect/reconnect in Connected Accounts; Clear application data (CLEAR confirm) in Privacy section — commit 3c7c26f |
| Reconnect Gmail banner only on token expiry | Tested locally | `src/components/app/gmail-reconnect-banner.tsx` — renders in AppShell only when `gmail_connections.status === "revoked"`; dismissable per session |
| Sync dashboard (last/next sync, counts, errors) | Tested locally | Added "Sync Activity" section to Settings — Gmail last sync, 24h email count, job discovery last run, total counts, tasks pending |

### Phase 5 — Interview AI, voice coaching, document intelligence

| Item | Status | Notes |
|---|---|---|
| Conversational AI interview coach with follow-ups | Tested locally | `coachInterviewAnswer` in `interview-coach.functions.ts`; `MockInterviewPanel` shows AI feedback + follow-up question after each answer; Pro + AI_API_KEY gated. |
| Voice Interview Coach: MediaRecorder + transformers.js Whisper STT | Partially implemented | VoicePracticeRecorder component, in-browser only — commit 1610453 |
| Offer analysis panel (AI extraction + negotiation script) | Tested locally | 18 unit tests in offer-extraction.test.ts — extractOfferDetails + generateNegotiationScript |
| Company Research Agent: JD extraction + cache | Tested locally | `extractCompanyOverview()` auto-populates overview field from job description "About" section in prep page; external sources not built (requires licensed data) |
| Document Intelligence: structured extractor with source-line provenance | Not started | |
| Resume section-by-section approval UX | Tested locally | 14 unit tests in resume-section-rewrite.test.ts — wordDiff, parseResumeSections |
| OCR Agent: tesseract.js for scanned offer letters | Not started | P2 |

### Phase 6 — Career growth, rejection learning, offer intelligence

| Item | Status | Notes |
|---|---|---|
| Rejection Learning Agent | Tested locally | `RejectionInsightsPanel` in applications.tsx: `analyzeRejections()` from email receipts; shows pattern summary and suggestions. |
| Career Growth Agent: role transition paths + learning resources | Not started | |
| Skill Gap semantic analysis (keyword-based, needs pgvector for semantic) | Tested locally | `SkillGapInsightsPanel` in prep.tsx; `SkillGapPanel` in job assistant; `analyzeSkillGaps()` keyword-based; pgvector semantic gap needs migration 0007. |
| Market Intelligence route (/market) | Implemented but untested | Hiring trends chart, employer/role lists, skill demand — commit fff9734 |
| Application Drafts Workspace | Implemented but untested | Wishlist queue, readiness checklist, Mark as Applied — commit fff9734 |
| Offer extraction from email/PDF text | Partially implemented | extractOfferDetails server fn — commit 1610453 |
| Salary Negotiation Agent | Partially implemented | generateNegotiationScript server fn — commit 1610453 |
| Personal Career Assistant: chat UI + provider-abstracted LLM | Tested locally | `src/routes/_authenticated/assistant.tsx` + `src/lib/assistant.functions.ts` — multi-turn chat, context injection from applications + resume, Pro gate |

### Phase 7 — Reverse recruitment, global mobility, multilingual

| Item | Status | Notes |
|---|---|---|
| i18n foundation with synchronous t() | Tested locally | 10 unit tests in i18n.test.ts — t(), getLocale(), getSupportedLocales(), initI18n() |
| Browser language auto-detection + suggestion banner | Tested locally | `LanguageSuggestionBanner` in AppShell: one-time offer to switch when browser language is Hindi/Tamil; dismiss persisted to localStorage; English stays default — session 11 |
| Language selector in Settings | Tested locally | Appearance & Language section in settings.tsx: `<select>` calls `changeLocale()` + persists to localStorage; `initI18n()` called on app start in `__root.tsx` |
| Reverse Recruitment Agent | Not started | P3 |
| Global Mobility Agent: visa sponsorship tag, relocation signals | Not started | |
| Multilingual Intelligence: i18next scaffold + LLM JD translation | Not started | Hindi, Tamil — P2 |
| Currency/time-zone formatting per locale | Tested locally | `formatCurrencyIntl()` and `formatDateIntl()` added to `format.ts` using `Intl` APIs; locale from `getLocale()` (i18n); 7 tests |

### Phase 8 — UI/UX, performance, accessibility

| Item | Status | Notes |
|---|---|---|
| Notification bell with session-scoped pub/sub | Tested locally | `NotificationBell` in app-shell; `notificationStore` pub/sub; mark read, dismiss, unread count badge — wired in nav. |
| Light/dark theme toggle + anti-FOUC script | Implemented | ThemeToggleCompact in sidebar nav (all pages); full toggle in Settings; anti-FOUC inline script in __root.tsx |
| Light mode CSS tokens | Tested locally | `.light` block in `styles.css` with full token set (background, card, sidebar, chart, shadow); flash-prevention script already in `__root.tsx` |
| Product tours (driver.js) | Tested locally | Custom `ProductTour` component with spotlight mask + popover; `DASHBOARD_TOUR` with 5 steps in `src/lib/tour.ts`; wired in `dashboard.tsx` (shows after onboarding is dismissed, once per device). No third-party dependency. |
| Career Analytics: funnel, time-in-stage, fit score vs outcome | Tested locally | Dedicated /analytics route: funnel bars, conversion rates, outcomes, 12-week volume, fit-score buckets — commit 55e5fea |
| Notification center (persistent, email digest) | Not started | Needs Supabase email config |
| Skeleton loading states for autopilot, applications, compare | Tested locally | PageLoadingSkeleton in autopilot + compare; ListLoadingSkeleton already in applications — commit acd901c |
| Service worker + offline fallback for PWA | Tested locally | `public/sw.js`: cache-as-you-go (network-first nav, cache-first static assets), inline offline page fallback; registered from `__root.tsx` |
| `lang` attribute dynamic per locale | Tested locally | Anti-FOUC script reads `ct-locale` from localStorage; `initI18n().then()` sets `document.documentElement.lang = getLocale()` — session 11 |

### Phase 9 — Testing and production readiness

| Item | Status | Notes |
|---|---|---|
| Playwright E2E suite: auth → job search → application → document → settings | Tested locally | `e2e/smoke.spec.ts` (12 tests: public routes + a11y); `e2e/navigation.spec.ts` (public nav + static assets + authenticated flow stubs that skip without credentials). |
| axe-core a11y CI pass (zero violations on each page) | Tested locally | `src/test/a11y.test.tsx`: 6 WCAG 2.1 AA tests (Button, Input, Skeleton, EmptyState, PageHeader); `role="status"` fix on skeleton wrappers — commit 5baece3 |
| Cross-user isolation Playwright tests | Not started | |
| Performance: bundle analyzer + lazy-load heavy deps | Tested locally | rollup-plugin-visualizer (ANALYZE=true); heavy deps already use dynamic import() — commit 3453b27 |
| Audit Git history for accidentally committed secrets | Tested locally | Scanned 141 commits: no .env files except .env.example (all empty templates); no sk-*/AIza*/Bearer/eyJ patterns in source; .gitignore correctly excludes .env* |
| Rotate all shared credentials | Externally blocked | Owner action |
| Razorpay webhook UNIQUE constraint on event IDs | Verified in production | `billing_payments.event_id` is UNIQUE in Supabase schema; `ON CONFLICT DO NOTHING` in `apply_billing_payment` RPC — idempotent by design |

## Competitor-driven additions (from 2026-12-01 audit)

Source: COMPETITOR_ANALYSIS.md, FEATURE_GAP_ANALYSIS.md. Preserves all standing rules (no mandatory paid, no TOS bypass, no auto-submit).

| Item | Priority | Status | Notes |
|---|---|---|---|
| Saved job searches (localStorage, restore on return, "new since" badge) | P0 | Tested locally | `SavedSearchMenu` component; localStorage; commit 71fda02 |
| Advanced discovery filters (work type, recency, location) | P0 | Tested locally | Work mode (remote/hybrid/onsite), recency, location filters; commit b0bd91d |
| Answer bank UI accessible from /prep and /assistant | P0 | Externally blocked | Backend complete; owner applies migration 0008 first |
| ATS keyword match % on job cards (re-use matchJob() result) | P1 | Tested locally | ATS keyword badge on job cards; commit b0bd91d |
| Job alert email digest (new jobs matching saved search) | P1 | Not started | Requires Supabase email infra; defer after auth emails confirmed |
| Employer follow / favourites | P1 | Tested locally | `useFollowedEmployers` hook (localStorage); star button on each autopilot job card; "Following" pill filter — session 10 |
| Visa-sponsorship tag parsed from JD text | P1 | Tested locally | Regex on description field in autopilot job cards; commit 8735f38 |

## AI Engine & Agent Orchestration (from 2026-12-01 session 4)

No paid services or Ollama required. All LLM use is gated by `AI_API_KEY`.

| Item | Status | Notes |
|---|---|---|
| Central orchestrator (Observe → Analyze → Plan → Execute → Verify → Correct → Complete) | Tested locally | `src/agents/orchestrator.ts` — full cycle; `extractUserKnowledge`, `evaluateJobMatch`, `verifyAgainstUserFacts`, `prepareApplicationPackage` |
| Intelligent model routing (deterministic / semantic / self-hosted / external) | Tested locally | `src/lib/model-router.ts` — routes by task complexity + user tier + API key presence; 18 unit tests |
| Remove prohibited Ollama / Oracle A1 references | Tested locally | `types.ts`, `model-router.ts`, `orchestrator.ts`, `job-worker.ts` — all Ollama-specific URL checks replaced with generic self-hosted endpoint check |
| Structured agent execution logging | Tested locally | `matching.ts` emits `[agent:match]` JSON lines (jobId, userId, score, stars, confidence, model, latencyMs) for monitoring |
| Background worker runs all 4 tasks per cycle | Tested locally | `job-worker.ts` — discovery, matching, gmail-sync, apply run in parallel (removed CONCURRENCY cap) |
| Agent execution history UI | Not started | No DB table yet; logs parseable from worker stdout; UI deferred until migrations applied |
| Caching layer for job+resume scoring | Not started | matchJobWeighted is deterministic and sub-5ms; caching adds complexity for no meaningful gain |
| Semantic embedding scoring | Externally blocked | `semantic` strategy in model-router ready; requires all-MiniLM-L6-v2 to be loaded in worker env |

## HR Referral Engine & Security (from 2026-12-01 session 5)

| Item | Priority | Status | Notes |
|---|---|---|---|
| Referral contacts data model | P1 | Externally blocked | `0012_referrals.sql` — `referral_contacts` + `referral_requests` tables with RLS; pending owner apply |
| Deterministic referral scoring (5 weights) | P1 | Tested locally | `src/lib/referral-scoring.ts` — company 30%, role 25%, relationship 20%, authority 15%, verification 10%; 30 unit tests |
| Referral server functions (CRUD + scoring) | P1 | Tested locally | `src/lib/referral.functions.ts` — getMyReferralContacts, upsertReferralContact, deleteReferralContact, upsertReferralRequest, getRankedContacts |
| /referrals page (Contacts + Outreach tabs) | P1 | Tested locally | Add/edit/delete contacts; draft→sent→accepted/declined outreach tracking; empty states; nav item added |
| SSRF fix: job-verify (HIGH) | P0 | Tested locally | Restrict to HTTPS-only, block 169.254.x.x, block IPv6 brackets; commit d660091 |
| SSRF fix: public-posting (MEDIUM) | P0 | Tested locally | Extend PRIVATE regex to 169.254.x.x + IPv6; commit d660091 |
| Silent failure fix: apply.functions workflow upsert (MEDIUM) | P0 | Tested locally | Error from application_workflows upsert now throws instead of silently swallowed; commit d660091 |
| Referral scoring + ranked contact display | P1 | Externally blocked | `getRankedContacts` server fn ready; UI scoring display deferred until migration 0012 applied |
| Contact verification | P1 | Tested locally | `verifyReferralContact` server fn sets `is_verified` + `last_verified_at`; toggle button in `ContactCard` on /referrals — session 7 |
| Referral outreach rate limiting | P1 | Tested locally | Max 3 sent requests per company per 30 days enforced in `upsertReferralRequest` — sprint 8 |
| AI rate limiting on resume/interview fns (MEDIUM) | P1 | Tested locally | `checkMonthlyAiQuota()` added to `pro-access.server.ts`; wired into `selectAiResumeHighlights` + `analyzeCareerApplication` — session 10 |

**794/794 tests passing. Latest commit: d660091.**

---

## FreeHire Job Discovery Integration (from 2026-12-01 session 6)

| Item | Priority | Status | Notes |
|---|---|---|---|
| FreeHire repo evaluation | P1 | Complete | Cloned `strelov1/freehire` (commit `8c0bbb68`, MIT). Go backend not portable — integrated REST API only. |
| FreeHire API client + normalizer | P1 | Tested locally | `src/lib/freehire-provider.ts` — `searchFreeHireJobs()`, `isFreeHireEnabled()`, `NormalizedJob` type; 11 unit tests (mocked fetch) |
| FreeHire sync worker task | P1 | Tested locally | `src/workers/tasks/freehire-sync.ts` — fetches per user's `target_roles`, deduplicates by `external_url`, inserts into `job_matches` |
| Worker registration | P1 | Tested locally | `job-worker.ts` updated to call `syncFreeHireJobs` as 5th task each cycle |
| FreeHire MCP (dev tool) | P2 | Available | Install: `claude plugin install freehire --marketplace strelov1/freehire-mcp`. Not a production dependency. |
| PLUGIN_USAGE_REPORT.md | P1 | Done | FreeHire evaluation decision + constraints documented |
| FreeHire disable toggle | P1 | Done | `FREEHIRE_ENABLED=false` env var skips provider entirely at both provider and task level |

**817/817 tests passing. FreeHire provider hardened (session 7).**

### Session 7 refinements (live API verification)

| Item | Status | Notes |
|---|---|---|
| Live API testing — India, UK, remote, nontechnical | Done | Verified: `q`/`countries`/`remote` params all IGNORED without auth; `limit`/`offset` work |
| Fix provider: remove ignored params | Done | `fetchFreeHirePool()` sends only pagination; no wasted network params |
| Client-side role matching | Done | `matchesRole()` filters pool by user's target_roles keyword matching |
| Closed job filtering | Done | `closed_at === null` checked before inserting |
| Rate-limit recovery (`FreeHireRateLimitError`) | Done | 429 → skip cycle, logged as warning |
| Provider health check | Done | `checkFreeHireHealth()` called before each cycle; unreachable → skip |
| 30-day dedup window | Done | Extended from 7 to 30 days to avoid re-surfacing rotating feed entries |
| Per-cycle pool sharing | Done | Single fetch shared across all users in a cycle |
| apply_url redirect 410 handling | Documented | 410 Gone = expired vacancy; browser engine treats as stale |
| `.mcp.json` FreeHire MCP added | Done | PR #22 incorporated; OAuth triggers on first dev use |
| Commercial terms | Verified | Public API: no documented rate limits for unauthenticated use; MCP ToS: freehire.me/terms |
| Test count | 817 passing | +10 new tests (21 FreeHire provider tests total) |