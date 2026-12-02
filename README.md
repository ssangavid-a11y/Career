# CareerTrack

Build a complete polished mobile-first PRIVATE job search CRM web app named CareerTrack, functional not mockup. Use authentication, persistent backend database, per-user row-level access. Dashboard KPIs applications, active interviews, offers, followups overdue, funnel chart, monthly applications, upcoming tasks. CRUD applications with company, role, category (sales, account management, operations, corporate sales, QA), Chennai/other location, source URL, applied date, salary fixed/variable/total CTC in INR LPA, expected salary, notice period, interview stage, follow-up date, outcome, notes, priority, contacts, attachments. Kanban and table with filters/search. Opportunity comparison side-by-side weighted scoring salary fixed vs variable, role seniority, location, work hours, growth, benefits, notice and risk; avoid fake scores. Resume and cover letter version library with editable text, targeted role, factual claims, copy/export. Interview prep bank categorized by role with questions, editable STAR answer notes, company research notes and practice checklist. Recruiter CRM with contact names, communications timeline, next steps, reminders. Responsive beautiful modern navy/indigo design, accessible forms, empty states, confirmation dialogs, settings, CSV import/export, user-editable statuses. Seed ONLY a clearly labeled verified career profile (not fictitious applications): Zomato Senior City Growth Manager/Key Account Manager Jul 2024-Jul 2026, ~220 partners, ~120 onboarded, ads revenue ₹1.71L to ₹7.99L, 90% price parity, Supply Champion and Quality Expert twice; Swiggy Sales Manager-2 joined Aug 2026, CTC 9.4 LPA (7.52 fixed +1.88 variable); BYJU'S BDA May 2022-Jul 2023 top performer; Bajaj Finserv/HDB Financial Services senior sales representative Jan 2021-Feb 2022 (employer attribution to be confirmed); Netambit senior BDA Jul-Nov 2023 top performer; QA automation training Java Selenium TestNG Cucumber REST Assured SQL Jenkins Git, do not misrepresent as professional QA employment. User target Chennai roles and expected pay editable. No invented job applications, recruiter names, offer outcomes, education certificates, dates or quantified achievements. Make all records editable, preserve privacy, ensure CRUD works and data persists, deliver functional app.

## Development

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for environment variables, deployment steps and production configuration.

## Implementation update — November 20, 2026

The initial uploaded archive contained seven route placeholders. This revision implements those views and enhances applications with board mode, search, CSV export and private attachments. See [DEPLOYMENT.md](DEPLOYMENT.md) for a feature inventory, environment configuration, tests, deployment steps and known limitations. The uploaded `.env` is excluded from the deliverable archive; use `.env.example` and your existing deployment settings.
