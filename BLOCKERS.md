# CareerTrack AI — Blockers

**Last updated:** 2026-11-30

---

## P0 — Critical (Prevent Launch)

None currently.

---

## P1 — Major (Must Resolve Before Launch)

### B-001: Database migrations 0006–0010 not applied
- **Impact:** Job matching, semantic search, pgvector embeddings, and AI Autopilot advanced features do not work
- **Required action:** Owner applies migrations via Supabase SQL editor in correct sequence (0006→0010)
- **Reference:** `docs/MIGRATION_SAFETY.md`
- **Owner:** Repository owner

### B-002: Leaked credentials not rotated
- **Impact:** Supabase service key and Razorpay test keys exposed in prior git history
- **Required action:** Rotate via Supabase dashboard and Razorpay dashboard; update Fly.io secrets
- **Reference:** `docs/OWNER_ACTIONS.md`
- **Owner:** Repository owner — urgent

### B-003: AI_API_KEY not set in production
- **Impact:** AI-enhanced features (resume tailoring, cover letters, interview prep) use deterministic fallbacks only
- **Required action:** Set `AI_API_KEY` in Fly.io secrets or Supabase Vault
- **Owner:** Repository owner

---

## P2 — Significant (Resolve Before GA)

### B-004: Gmail OAuth credentials missing
- **Impact:** Gmail sync feature non-functional
- **Required action:** Create OAuth client ID/secret in Google Cloud Console; add to production secrets
- **Owner:** Repository owner

### B-005: Oracle Cloud VM not provisioned
- **Impact:** Background worker (job discovery, matching, automation) cannot run 24/7
- **Required action:** Follow `docs/OCI_DEPLOYMENT.md` once Oracle activates account
- **Owner:** Repository owner — pending Oracle account activation

### B-006: Fly.io deployment not verified
- **Impact:** Live production deployment unconfirmed
- **Required action:** Run `fly deploy --app careertrack-rgk` and verify live app
- **Owner:** Repository owner

---

## P3 — Minor (Pre-GA Polish)

### B-007: Job matching accuracy 42% vs 95% target
- **Impact:** Fit scores are deterministic-only; semantic boost requires pgvector (migration 0007)
- **Required action:** Apply migration 0007 (blocked by B-001)

### B-008: Pricing shows INR only
- **Impact:** International users may be confused by Indian Rupee pricing
- **Recommendation:** Add "prices in Indian Rupees" note or USD equivalent display

### B-009: No E2E tests running in CI
- **Impact:** Playwright tests exist but not in CI pipeline without test credentials
- **Required action:** Add `VITE_SUPABASE_URL` etc. as GitHub secrets; enable E2E in CI

---

## Resolved Blockers

| ID | Issue | Resolved | How |
|---|---|---|---|
| R-001 | Console 401 on landing page | 2026-11-30 | Added `.catch(() => {})` |
| R-002 | Resume drop zone not keyboard accessible | 2026-11-30 | Added `role="button"`, `tabIndex`, `onKeyDown` |
| R-003 | TypeScript compilation errors | 2026-11-30 | 0 errors confirmed by build |
