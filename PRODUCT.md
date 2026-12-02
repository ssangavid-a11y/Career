# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Global job seekers at any career stage (new graduates through senior executives), any profession, any country. Primary situation: actively searching for employment and wanting to eliminate routine manual scanning, form-filling, and status-chasing. Secondary audience: passive job seekers who want continuous background monitoring without daily effort.

## Product Purpose

CareerTrack AI manages the entire job search lifecycle autonomously. After a one-time setup (resume upload, career preferences, automation authorization), the platform continuously discovers vacancies, scores them against the user's profile, generates tailored documents, submits eligible applications, tracks employer responses via Gmail, and prepares interview materials — with zero routine manual intervention.

Success means: a user completes setup once and receives verified interview invitations without opening a job board again.

## Positioning

The only job search platform that runs the full lifecycle end-to-end: discovery → matching → document generation → form submission → reply tracking → interview prep. Job boards list vacancies. CareerTrack applies to them, verifies the submission, and watches the inbox. The differentiating mechanism is the combination of autonomous application submission (triggered by a verifiable star threshold) and strict factual constraint (every generated document is built exclusively from the user's own verified resume — no hallucinated experience, no fabricated qualifications).

## Operating Context

**Setup ritual:** User uploads resume, sets career preferences (target roles, locations, salary, work mode, visa status, blacklisted employers), and grants automation authorization. This is the only routine the platform requires.

**Matching engine:** Every discovered vacancy receives a 1–5 star AI rating derived from ten weighted criteria (skills 25%, experience 20%, responsibilities 15%, seniority 10%, salary 10%, location 5%, education 5%, industry 5%, career growth 5%). Missing information is classified as unknown, not as a match or mismatch. Weights are user-adjustable.

**Application threshold:** Jobs rated strictly above 4.5 stars with satisfied mandatory eligibility are auto-submitted. Jobs rated exactly 4.5 stars or below, and jobs with unresolved material uncertainty (high rating but low confidence), appear in a Review Required queue.

**Mandatory eligibility gate:** Work authorization, minimum experience, mandatory certifications, blacklists, duplicate detection, and notice period compatibility block automatic submission regardless of star rating.

**Gmail sync:** Background synchronization tracks interview invitations, assessments, offers, and rejections and updates application statuses automatically.

**18-state lifecycle:** Newly Discovered → Highly Recommended → Review Required → Application Queued → Preparing Documents → Filling Application → Applying → Submission Verification → Successfully Applied → Action Required → Failed — Retry Eligible → Interview Scheduled → Assessment → Offer Received → Rejected → Withdrawn → Closed or Expired → Ineligible.

**Pricing:** Four plans (Free, Pro, Autopilot, Recruiter), currently priced in INR via Razorpay as a bootstrap market choice. Global pricing is the declared intent; INR is not a geographic restriction.

## Capabilities and Constraints

**Confirmed capabilities:**
- Continuous job discovery from employer career sites and job platforms
- AI match scoring with fractional star ratings and per-criterion explanations
- ATS-friendly tailored resume generation per vacancy
- Cover letter generation when required
- Automated employer application form completion and submission
- Submission verification before marking a job as applied
- Deduplication, idempotent retry, and controlled concurrency for submission
- Bulk application (select, Apply Selected, Apply All Eligible)
- Gmail OAuth synchronization for reply tracking
- Interview preparation materials (questions, coaching)
- Analytics dashboards: application counts, success rates, interview trends, skill gaps
- Skill gap analysis against matched vacancies

**Undecided:**
- Multilingual interface (English is confirmed default; localization scope is open)
- Exact resume rescoring trigger cadence (confirmed it recalculates on preference changes; real-time vs batch is open)

**Constraints:**
- **No mandatory external AI API** — all core features (job matching, resume tailoring, cover letter, ATS analysis, interview prep, eligibility checking) run entirely on CareerTrack's own deterministic algorithms and client-side open-source models. External AI providers (Google Gemini, OpenAI, etc.) are supported as optional enhancements for Pro features but are never required for the platform to function.
- No auto-submission to jobs that fail mandatory eligibility regardless of star rating
- Never fabricate qualifications, employment history, achievements, or skills in generated documents
- Never bypass employer security mechanisms (CAPTCHAs, 2FA) or platform restrictions
- Application history, user accounts, and resume data must be preserved across any redesign
- Automation requires explicit ongoing user authorization; must provide pause, resume, and stop controls

## Intelligence Architecture

CareerTrack operates an independent AI platform. No external AI subscription is required.

**Core intelligence (no API key, no internet AI call):**
- `matchJobWeighted()` — 10-criterion weighted scoring engine. Skills 25%, experience 20%, responsibilities 15%, seniority 10%, salary 10%, location 5%, education 5%, industry 5%, growth 5%. Confidence: high ≥6/9 known, medium 4–5/9, low ≤3/9.
- `buildTargetedResume()` — keyword-driven resume tailoring. Reorders and selects original content only. Deterministic.
- `buildCoverLetter()` — template engine using evidence extracted from resume. Deterministic.
- `localAtsScore()` — ATS keyword gap analysis. Deterministic.
- `runCareerAgents()` — multi-step application package pipeline. Deterministic.
- `localSelectHighlights()` — TF-IDF resume line selection ranked by job description relevance.
- `localCareerBrief()` — keyword-overlap evidence-to-requirement mapping for interview prep.
- `scoreStarAnswer()` — STAR completeness detection for interview coaching feedback.
- `localStarAnswerTemplate()` — STAR skeleton generation from resume context.

**Client-side AI (browser WASM, no server call):**
- `embed()` via `all-MiniLM-L6-v2` (Transformers.js, Apache-2.0) — 384-dim semantic embeddings. Used for semantic job-resume matching when pgvector migration is applied.
- `getWhisper()` via `Xenova/whisper-small.en` — in-browser voice-to-text for mock interview input.

**Optional Pro AI enhancement (graceful degradation to local fallback when unconfigured):**
- LLM resume highlight selection → falls back to `localSelectHighlights()`
- LLM career brief analysis → falls back to `localCareerBrief()`
- LLM resume bullet tailoring → returns `available: false` with clear message
- LLM cover letter generation → falls back to `buildCoverLetter()`
- LLM interview coaching → falls back to `scoreStarAnswer()` STAR feedback
- LLM answer suggestions → falls back to `localStarAnswerTemplate()`

**Infrastructure:** Fly.io free tier (256 MB, shared CPU). Supabase free tier. $0/month baseline cost. See `docs/PLUGIN_USAGE_REPORT.md` for full audit.

## Brand Commitments

- **Name:** CareerTrack AI
- **Tagline:** Your Career. On Autopilot.
- **Category:** Global autonomous AI career management and job application platform
- **Voice:** Clear, confident, natural, concise, professional — never technical jargon toward end users
- **Personality:** Intelligent, trustworthy, professional, modern, innovative, effortless, empowering
- **Visual identity:** Full redesign is authorized. Existing colors, typography, layouts, and components are not locked. The name, tagline, and personality commitments above are the binding constraints. Quality bar: premium, internationally competitive SaaS.
- **Avoid:** Generic AI aesthetics, excessive gradients, unnecessary cards, visual clutter, inconsistent typography, distracting animations, anything that feels like a template

## Evidence on Hand

- Live job count badge sourced from `job_index` table (confirmed real data)
- INR pricing via Razorpay confirms bootstrapped India-first launch with global ambition
- Gmail OAuth integration and automation settings confirm existing background infrastructure
- 493 Vitest unit tests passing as of 2026-11-30
- Existing routes: landing (`/`), auth (`/auth`), pricing (`/pricing`), and authenticated app routes (`/dashboard`, `/jobs`, `/profile`, `/prep`, `/analytics`, `/settings`)
- **Absent (must not fabricate):** testimonials, case studies, confirmed revenue, confirmed user count, confirmed application success rates

## Product Principles

1. **Autonomy by default.** The user's time is the product. Every routine action that the platform can perform reliably without human input should happen automatically, without confirmation prompts.
2. **Verified truth only.** Every AI output — match ratings, generated documents, application decisions — must be traceable to the user's actual profile data. Uncertainty is disclosed, not papered over.
3. **Transparent operation.** The user can always see what the platform is doing, why a job was scored a given rating, what happened with each application, and what the system is waiting for.
4. **Global first-class.** No country, profession, or career stage is a second-class case. Defaults must work for an international user without configuration.
5. **Minimal but correct intervention.** The platform requests human action only when genuinely unavoidable: external authentication, legally required declarations, missing mandatory data, or actions explicitly outside the user's granted authorization.

## Accessibility & Inclusion

WCAG 2.2 AA target. Keyboard navigation, screen reader compatibility, semantic HTML, accessible form controls, minimum 4.5:1 contrast ratios, touch-friendly mobile controls (minimum 44×44 px), and `prefers-reduced-motion` support required across all surfaces.
