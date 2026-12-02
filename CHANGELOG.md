# Changelog

All notable changes to CareerTrack AI are documented here.
Format follows [Conventional Commits](https://www.conventionalcommits.org/).

---

## [Unreleased]

### Added
- Agent Command Centre (`/agent-centre`) with 18-agent dashboard, real-time DB-backed status, activity timeline, schedule panel, and system health metrics
- `src/lib/agent-activity.ts` — `getAgentStats` and `getRecentActivity` server functions querying 7 live DB tables
- `src/lib/company-research.ts` — server functions for `company_research` DB table: get, save, delete
- 6 architecture and compliance docs: `AI_ARCHITECTURE.md`, `WORKFLOW_ENGINE.md`, `LICENSE_COMPLIANCE.md`, `OPEN_SOURCE_AGENT_INTEGRATION.md`, `IMPLEMENTATION_STATUS.md`, `AGENT_SKILLS.md`
- `resources/manifests/RESOURCE_INVENTORY.md` — 15 evaluated open-source repositories

---

## 2026-11-30 — TypeScript + SEO polish

### Fixed
- Resolved all TypeScript errors across 73 files (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, HuggingFace transformer cast, TanStack Start server function calling convention, `ValidateSerializableMapped` serialization)
- `PortfolioSection.content` narrowed from `Record<string, unknown>` to `Record<string, string|number|boolean|null>` for TanStack Start serialization compliance
- Added `Promise<UserConfig>` return type to `vite.config.ts` to prevent boolean widening

### Added
- `og:image` and `twitter:image` meta tags on landing page

---

## 2026-11-30 — Phase 4+5: Interview Coach, Voice, Portfolio Studio, i18n, Deployment

### Added
- Interview Coach: stage-specific question banks, mock interview, STAR feedback, voice analysis via Whisper WASM
- Voice Interview Agent: `use-voice-recorder.ts`, real-time transcription
- AI Portfolio Studio: editor with 5 templates, 4 colour themes, public route `/p/:slug`, section CRUD, DOCX link
- i18n: English, Hindi, Tamil; live locale switcher; `t()` utility
- Product tour: spotlight-based guided tour for new users
- Fly.io deployment: `fly.toml`, `Dockerfile`, `NITRO_PRESET` support
- PWA manifest, Apple icons, maskable icons, Open Graph sharing image
- Browser extension v0.4.0: contact autofill on HTTPS forms
- Plans (Free/Pro/Autopilot/Recruiter) with monthly/annual billing via Razorpay
- Screening Answer Bank with STAR framework

### Changed
- Deployment target: Vercel → Fly.io (commit `795e690`)
- Removed Lovable build dependency (`c121657`)
- Gmail controls moved to Settings → Connected Accounts

---

## 2026-11-30 — Phase 3: ATS, Cover Letter, State Machine, Semantic Scoring

### Added
- ATS readiness analysis: keyword gap detection, format scoring, fit percentage
- Cover letter generation with evidence selection and warning detection
- Application state machine with valid transition enforcement
- Hybrid semantic scoring: vector similarity + deterministic keyword matching
- Salary benchmark parsing from job descriptions
- Smart salary negotiation strategy
- Rejection pattern learning
- Market Intelligence page

### Fixed
- Removed dangling count query from interview pack
- Resolved `noUncheckedIndexedAccess` TS errors in `wordDiff` and applications

---

## 2026-11-30 — Phase 2: pgvector Semantic Matching + Location Types

### Added
- pgvector semantic matching: 384-dimension embeddings via HuggingFace `Xenova/all-MiniLM-L6-v2`
- Location type migration (`drizzle/migrations/0006_location_types.sql`)
- `matchJobsSemantic` Supabase RPC
- Resume version restore: `setActiveResumeVersion` server function
- Receipt-stage suggestions in Career Inbox
- Career Inbox: conversation view, Gmail reconciliation, auto-create application from unlinked receipt

---

## 2026-11-30 — Phase 1: Security, Career Inbox, Theme, Admin

### Added
- Security hardening: RLS policies, auth middleware, rate limiting
- Career Inbox: Gmail vault-encrypted token storage, 15-min background sync, automatic status updates
- Theme toggle: light / dark / system
- Admin console: real metrics, employer verification, report moderation
- Recruiter workspace: employer orgs, roles, admin-verified job posting
- Competitive gap matrix: CareerTrack vs Arya, 13 categories, P0–P4 roadmap

---

## Earlier (Initial build)

### Added
- Core application: Dashboard, Applications (CRUD, board/list, CSV export), Compare Opportunities
- Resume Studio: versioned text library, targeted resume builder, evidence selection
- Career profile: salary/role preferences, employer history, training
- Settings: 9 sections (Account, Career Preferences, AI Autopilot, Connected Accounts, AI Preferences, Notifications, Billing, Appearance, Privacy)
- Multi-step onboarding wizard (5 steps)
- Supabase backend: PostgreSQL + RLS, Edge Functions, pg_cron job discovery
- 13 employer career page feeds, deduplication, `job_index` table
- Comparison presets: Balanced, Salary priority, Career growth, Work-life balance, Job security
- Skill gap analysis and learning task recommendations
- LinkedIn profile optimization
- Contacts and reminders tracker
- Document export (PDF/DOCX with 6 templates)
- Admin console

---

## Pending Owner Actions

| Action | Blocker |
|--------|---------|
| Apply 4 DB migrations | Supabase SQL editor access required |
| `fly deploy --app careertrack-rgk` | Fly.io CLI + secrets required |
| Rotate Razorpay / Supabase service key / Gemini key | Credentials exposed in git history |
| Google OAuth verification | Google Cloud Console submission |
