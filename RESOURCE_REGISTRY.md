# Resource Registry — CareerTrack AI

Tracks the installation status of optional Python/Node tools used by the scraper layer.

## Crawl4AI

| Field | Value |
|---|---|
| Status | **PENDING** — owner must run setup |
| Install command | `python scripts/setup_crawl4ai.py` |
| Venv location | `.venv-crawl4ai/` (isolated, Windows) |
| Python required | 3.10+ (3.12.10 installed) |
| Verification steps | see below |

### Setup steps (owner must run)

```sh
# From project root — takes ~5 min (downloads Playwright Chromium)
python scripts/setup_crawl4ai.py
```

The script:
1. Checks system + venv for existing installation
2. Creates `.venv-crawl4ai/` isolated environment
3. Installs `crawl4ai` via pip
4. Runs `crawl4ai-setup` (installs Playwright browsers)
5. Runs `crawl4ai-doctor` (health check)
6. Smoke-tests extraction against `https://example.com`
7. Writes `scripts/crawl4ai_setup_report.json` with results

### Expected smoke-test output

```json
{
  "version": "0.6.x",
  "setup_ok": true,
  "doctor_ok": true,
  "smoke_ok": true,
  "smoke_url": "https://example.com",
  "smoke_title": "Example Domain",
  "smoke_content_len": 150,
  "smoke_memory_peak_mb": 15.0,
  "smoke_elapsed_s": 8.0
}
```

### Adapter location

`src/lib/scrapers/crawl4ai.ts` — automatically uses `.venv-crawl4ai/Scripts/python.exe`
when present; falls back to system `python`.

---

## Issue #10 failure diagnosis

**Date:** 2026-11-30 22:34–22:39 UTC

**Error:** `claude exited null: Warning: Opus 5.5 not available — using Opus 4.6 for this session`

**Root cause:** The `claude` subprocess received a signal-based kill (exit code `null` in
Node's `child_process` close event = process terminated by OS signal, not normal exit).
The only captured output was the model-warning banner — the process printed that then crashed.
Duration was ~5 minutes, well under the 15-minute `CLAUDE_TIMEOUT_MS` limit.

**Likely cause:** OOM kill or Windows process crash while loading Opus for a large
multi-resource task (issue #10 asked to install 6 tools simultaneously).

**Mitigation already in place:** `runClaude()` in `scripts/task-worker.js` already passes
`--model` when `WORKER_CLAUDE_MODEL` env var is set (line 239). Set this to a lighter model
to reduce memory pressure:

```sh
# Example: use Sonnet instead of Opus for worker subprocess
WORKER_CLAUDE_MODEL=claude-sonnet-4-5 node scripts/task-worker.js
```

**Recommended fix:** Split large tasks into single-tool issues (as issue #11 does for Crawl4AI).
The worker itself is not broken — issue #11 dispatched successfully.

---

## Scraper adapter status

| Tool | Status | Notes |
|---|---|---|
| Crawl4AI | **INSTALLED** (local) | v0.9.6 in `.venv-crawl4ai/`; local dev only; Fly.io uses Crawlee |
| Scrapling | **INSTALLED** (local) | v0.5.2 in `.venv-crawl4ai/`; uses `Fetcher` (not StealthyFetcher) |
| Scrapy | **INSTALLED** (local) | v2.20.0 in `.venv-crawl4ai/`; uses `python -m scrapy fetch` |
| Crawlee | **INSTALLED** (npm) | Production fallback on Fly.io; not in package.json — owner installs |
| Browser Use | PENDING (paid) | Excluded from auto-fallback; requires paid API key |
| Colibri | UNRESOLVED | Package name unresolved — owner must confirm |

Fallback chain: crawl4ai → crawlee → scrapling → scrapy (source-aware routing for ATS hostnames).
Source hints: greenhouse.io/lever.co/ashby.com → crawl4ai first; workday.com/taleo.net/icims.com → scrapling first.
