# CareerTrack Chennai production launch

## 1. Deploy and run the discovery worker

1. Use an isolated Supabase staging project and a separate Vercel test project for payments. Confirm that authentication, storage buckets and database all belong to that project. Configure the Git repository root as the application root. The existing production project uses Vercel's `tanstack-start-lovable` preset, Node 26.x, and default install, build and output settings. Preserve its working SSR setup. On a new project match that configuration and select Bun via the committed lockfile. Keep the existing Nitro/Vite config.
2. On a developer machine with Git, Bun, psql, gh and the Supabase CLI installed, start from the billing branch and test the source. Example commands are for Bash or WSL. Obtain the Postgres connection string in Supabase's Connect panel, with SSL. Set DATABASE_URL in the shell privately. For Drizzle CLI the repository reads LOVABLE_DB_MIGRATION_URL. The app's four Supabase HTTP variables are separate.
   
   ```bash
   git clone https://github.com/rgkarthees/careertrack-chennai.git
   cd careertrack-chennai
   git switch launch/razorpay-test-integration
   cp .env.example .env.local
   bun install --frozen-lockfile
   bun run test
   bun run build
   ```

3. For a **fresh empty staging database only**, apply the checked-in SQL in order. Stop on the first failure. The base schema creates policies and functions. Running db push on the Drizzle schema alone misses custom SQL. Use one migration owner and one migration history. The example applies SQL directly with psql. If adopting Supabase CLI migration history later, baseline the files you already applied before using db push.

   ```bash
   set -euo pipefail
   : "${DATABASE_URL:?Set your staging Postgres connection string}"
   for file in drizzle/migrations/000[0-5]_*.sql supabase/migrations/*.sql; do
     printf 'Applying %s\n' "$file"
     psql -X --set=ON_ERROR_STOP=1 --single-transaction "$DATABASE_URL" -f "$file"
   done
   ```

   **Existing Chennai database:** back up first. Compare the deployed migration history and actual schema with both migration directories. Earlier releases also applied SQL directly. Inspect the private buckets `attachments` and `career-resumes`, RLS, grants, `ensure_user_setup`, `application_email_receipts`, `auto_apply_settings`, and `email_application_dispatches`. Apply only missing migrations, in order. For a database already at PR #64, apply the new billing migration once. Regenerate Supabase TypeScript types after schema changes. Validate reads and writes with two different signed-in test users.

4. Google Cloud → Google Auth Platform. Configure Branding, Audience and Data Access. Use an **External / Testing** app with named test accounts in staging. Enable Gmail API for that Cloud project. Create a Web application OAuth client. Its authorized redirect URI is the exact Supabase callback displayed under Authentication → Sign In / Providers → Google (normally `https://PROJECT_REF.supabase.co/auth/v1/callback`). Put its client ID and secret in the Supabase Google provider. Configure the app origin as the Supabase Site URL and allow the precise `/auth` redirects the app generates, including Gmail return query parameters, and the password reset callback. Use only trusted origins. Inspect auth.tsx and gmail-client.ts when customizing a domain. Keep broad preview wildcards out of production. Test sign-in, denied Gmail consent, read consent, send consent and revocation independently.
5. Vercel → project → Settings → Environment Variables. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` to the project URL/publishable key in their corresponding build/browser and server scopes. Add `SUPABASE_SERVICE_ROLE_KEY` to server runtime only for billing. Use optional `CAREERTRACK_AI_MODEL` with `AI_GATEWAY_API_KEY` or supported Vercel OIDC. Keep `BILLING_ENABLED=false` initially. Redeploy after changes, especially VITE values. Production is built from main. vercel.json disables automatic builds of other branches, so explicitly deploy a test project or staging branch for verification. Test deep links, page refresh, signed-out redirects, upload/download, and user isolation. Never commit .env.local, database passwords or service keys.
6. **JobSpy:** GitHub → Settings → Secrets and variables → Actions → **Variables**. Set JOBSPY_ENABLED=true and JOBSPY_SITES to a space-separated subset of linkedin indeed naukri glassdoor that you are permitted to query. No custom Action secrets are referenced. The workflow uses a read-only contents permission, Python 3.11 and python-jobspy 1.5.0. Configure and run once from the default branch:

   ```bash
   gh variable set JOBSPY_SITES --body 'indeed'
   gh variable set JOBSPY_ENABLED --body true
   gh workflow run jobspy.yml --ref main
   gh run list --workflow jobspy.yml --limit 3
   gh run watch RUN_ID --exit-status
   gh run download RUN_ID -n jobspy-results -D ./jobspy-output
   ```

   The cron runs at 02:30 UTC (08:00 IST). Check board warnings and missing boards in the combined output. The workflow writes JSON/CSV artifacts with seven-day retention. It does not write to Supabase, send Gmail or submit applications. The existing personal scheduled tasks are separate from this deployment. A commercial multi-user importer needs tenant-specific targets, an authorized worker identity, durable per-run checkpoints and deduplication before enabling writes. The cron-auth helper itself schedules nothing. Do not install a second scraper as a Vercel cron. The Chrome extension is optional and installed separately as an unpacked extension for testing.

## 2. Billing and access

**Release offer:** Free includes tracking, discovery, local resume and interview preparation, exports and recruiter drafts. Pro adds hosted AI evidence analysis, resume highlight selection and job-specific interview prompts. The authenticated server checks active expiry before either existing AI gateway call. Settings contains the upgrade modal. Proposed later Pro features include scheduled Autopilot, batch recruiter queue execution and hosted mock interviews. Gate these where the work executes, including background workers. Existing ChatGPT tasks, local browser code and previously downloaded documents cannot be protected by a React modal. Keep those capabilities out of advertised paid benefits until enforcement and per-customer limits exist.

**Test Checkout:** The reference price is ₹199 for a single 30-day pass, charged in INR as 19900 paise. Confirm final consumer price and tax treatment before launch. The one-time checkout does not authorize recurring debits.
1. Apply supabase/migrations/20261127000000_razorpay_billing.sql in staging. Subscription tier and expiry live in an owner-readable entitlement row. A missing row or expired timestamp means Free. Keep paid state separate from editable profiles. Never grant browser access to billing_links, billing_payments or the entitlement-writing RPC.
2. Create Razorpay **Test Mode** keys. Put RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY and BILLING_ENABLED=true in staging Vercel. Generate a distinct webhook secret and enter the same value in Razorpay. Keep test and live payment accounts, keys, webhook secrets and databases separate. The server returns only the publishable checkout key and a server-created order.
3. Deploy the branch to staging. In Razorpay configure an HTTPS webhook at /api/razorpay/webhook. It must be reachable without Vercel deployment protection or app login. Subscribe to payment.captured and subscription.charged. The endpoint authenticates the exact raw body; browser callbacks never grant access. Keep old webhook secrets available for retries when planning key rotation, or reconcile outstanding deliveries before switching.
4. Sign in to a staging test user. In Settings select Upgrade to Pro and use a Razorpay test payment method. Verify the order-to-user link, a captured payment row, expiry and the gated server call. Repeat with failed payment, dismissal, expired access, duplicate deliveries, invalid signature, wrong amount/currency, a second account and an out-of-order event. The DB test below uses a dedicated clean staging user and rolls back its fixtures:

   ```bash
   psql -X -v ON_ERROR_STOP=1 -v test_user='YOUR_STAGING_AUTH_USER_UUID' "$DATABASE_URL" -f scripts/test_billing.sql
   ```

5. **Recurring subscriptions:** The webhook also accepts subscription.charged for **pre-linked** subscriptions. For an operator-provisioned monthly subscription, create the INR plan and subscription in the correct merchant mode, verify its paid amount and plan ID, and bind its ID to the authenticated customer *before sharing its authorization link*. Example psql statement for a trusted operator, with variables supplied via -v:

   ```sql
   insert into public.billing_links(provider_id,kind,user_id,amount_paise,plan_id)
   values (:'sub_id','subscription',:'auth_user_id'::uuid,19900,:'plan_id');
   ```

   Each verified charge grants through the provider's current_end. A companion payment.captured for an unlinked subscription order is acknowledged without a second grant. No self-service recurring mandate is sold by the supplied modal. Before selling recurring plans, publish renewal terms, implement cancellation/support, and test failed charges, refunds, disputes and manual reconciliation. The reference implements the two requested paid events. Refunds and chargebacks require an operator adjustment or an additional reversal handler before unattended commercial operation. Reconcile “unmapped” events against the Razorpay dashboard, including any event delivered before an operator created a link. Replay through a controlled reconciliation process after linking.
6. Set a provider budget/rate limit for AI and monitor duplicate checkout creation, failed webhooks, unmapped references and delayed access. Do not log payment payloads, resumes, email contents, API secrets or full signatures. The user can reopen Settings to refresh access after a delayed payment. Test rollback with billing still enforced: setting BILLING_ENABLED=false is a deliberate return to open access for the two AI features.

## 3. Merchant and OAuth launch review

- privacy.tsx currently describes personal/testing use. Before commercial launch name the legal operator, the public support/deletion email and actual effective date. Describe Razorpay as payment processor, order/payment/subscription identifiers, expiry, retention, support and deletion exceptions. Explain what Gmail metadata is retained, the limited circumstances when message bodies are read, and what browser/session data survives sign-out. Explain the optional sending of job applications with attachments as well as recruiter messages. Keep the Google API Limited Use statement. Cross-check AI input filtering against the claim about Google-derived data.
- terms.tsx should state the final INR price, taxes, access period, one-time versus recurring billing, digital fulfilment timing, renewal/cancellation if offered, refund eligibility, request channel, timelines and what happens when a payment is captured but access is delayed. Publish the actual commercial terms and operator identity. Add public contact, pricing and refund/cancellation information reachable on mobile without logging in. Explain that fulfilment is online. Make every link accessible from the public homepage and Checkout.
- Complete the Razorpay activation form for the actual entity and settlement account. Provide the documents requested for that business type through the merchant dashboard. Register the exact live website. Policy pages alone do not constitute KYC or guarantee activation.
- Verify domain control in Search Console; use consistent branding and the same published homepage/privacy URLs in the Google consent screen. Prefer your own verified domain. Disclose the Supabase auth domain if Google requests it; configure a custom auth domain if necessary. Show a reviewer how each scope is requested in context and what happens if declined. gmail.readonly is restricted; gmail.send is sensitive. A server-side transfer/storage of restricted-scope data can bring a security assessment into scope, including when only derived receipt metadata is retained. Describe the actual data flows to Google. Prepare a reviewer walkthrough and test instructions. Keep unrelated AI and billing traffic out of Gmail data.
- Before inviting public customers, restrict or remove the authenticated load_verified_career_profile() RPC and its import control. Migration 0000 embeds founder-specific employment and salary data and grants execution to authenticated users. Review historical migrations, seed routines and personal dashboards before expanding repository or app access.
- Move to live keys only after the merchant, OAuth and test gates are complete. Configure the live webhook separately. Verify that two unrelated accounts cannot read or change one another's applications, attachments, payment links or tier.

### Official references

- [Supabase Google provider](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [Vercel TanStack Start](https://vercel.com/docs/frameworks/full-stack/tanstack-start)
- [Razorpay Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/)
- [Webhook signatures and replay handling](https://razorpay.com/docs/webhooks/validate-test/)
- [Subscription event payloads](https://razorpay.com/docs/webhooks/subscriptions/)
- [Razorpay merchant website onboarding](https://github.com/razorpay/markdown-docs/blob/master/payments/dashboard/account-settings/business-website-details.md)
- [Google Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes)
- [Google restricted scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification)
