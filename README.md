# Science on Wheel — Group 2 / Studio 03 / v3.0

Educational programme management with the reference-inspired dark UI, local
experiment games, school learning workflows, and Supabase PostgreSQL preparation.

**Start here:** [START-HERE.md](START-HERE.md). This version is not the earlier
SQLite package. The browser title contains **Group 2 Studio 03** and the sidebar
contains **Group 2 · Studio 03 · v3.0**, so you can identify the running build.

## Main workspaces

| Area | Routes | Owns |
| --- | --- | --- |
| Public | `/`, `/login`, `/register` | Initiative, role selection, school onboarding |
| Education | `/user/education`, `/admin/education` | Student/teacher roster, event programme, readiness, attendance, classroom logs, sessions and history |
| Engagement | `/user/engagement`, `/admin/engagement` | Resources, pre/post/follow-up assignments, review, certificates, inbox and announcements |
| Learning | `/user/experiments`, `/user/quiz`, `/user/games` | Experiment library, quizzes, six server-scored games, XP, levels and badges |
| Feedback | `/user/feedback`, `/admin/feedback` | Separate structured student, teacher and staff questionnaires |
| Reporting | `/admin`, `/admin/reports`, `/admin/insights` | Live estimates, monthly snapshots, daily/annual reports, paired learning evidence, planning previews and demand baseline |
| Verification | `/verify/:code` | Minimal public certificate-validity response, without participant names |

## Database and authentication

- Canonical Prisma schema now uses PostgreSQL with `DATABASE_URL` / `DIRECT_URL`.
- Supabase is the database host; existing Express JWT/password-hash authentication
  remains. This is **not** a Supabase Auth conversion.
- Database credentials belong on the API server only, never in Vite variables.
- Reviewed migrations enable server-only RLS on application tables.
- No remote Supabase project, real data migration or production deployment has
  been performed. A project connection is still required.
- [Supabase provisioning and safe transfer](docs/SUPABASE.md).

## Commands

```sh
npm ci
npm run db:generate
npm run db:migrate                 # review-only, no connection/writes
# Only after secure configuration and SQL review:
npm run db:migrate -- --apply-reviewed
npm run dev                       # API + web
```

Open http://localhost:5173. The frontend uses a strict port: if an older process
already occupies 5173, it fails clearly instead of silently switching ports.
Stop the old process before starting this package. Open this extracted project
folder in Antigravity, not a previous copy. Do not open `dist/index.html` through
`file://`; use a Vite or SPA web server.

For the complete certificate-ready development demo (completed visits, PRESENT
attendance, participant profiles, and reviewed learning evidence), use the
explicit empty-database path in [`DEMO-SEED.md`](DEMO-SEED.md):
`$env:NODE_ENV='development'; $env:DEMO_SEED='true'; npm run db:seed:demo`.
It refuses production and any database that already contains a user. `npm run
db:seed` is the separate guarded Prisma catalog seed and is not the
certificate-demo setup; do not use either seed against an existing school
database. Change the documented development credentials before sharing the
environment. New schools can use registration.

## Verification commands

```sh
npm run build
npm run test:features
npm run db:verify-offline
```

Run `node ui-smoke.mjs` from `apps/web` for render checks. Stop development servers
while running feature tests: the runner temporarily generates a SQLite test
client and restores the PostgreSQL client afterward. Tests use only synthetic,
temporary records; no school database is discovered or modified automatically.

## Boundaries

- Roles remain USER and ADMIN; student/teacher profiles are managed educational
  records, not individual login identities.
- Certificates are printable/text-downloadable with public verification URLs.
  They are not third-party cryptographic credentials or automatically generated QR files.
- Notifications are in-app; email/SMS/push delivery is not configured.
- Month-end catch-up requires a visible signed-in admin browser and running API.
  It catches up after downtime; it cannot run while the local computer is off.
- Recommendations and forecasts are transparent rules/baselines, not a trained
  AI model or proof of causal educational impact. Inventory prediction and
  geographic route optimization are not Group 2 features in this build.
- See [GROUP2-STATUS.md](GROUP2-STATUS.md) for the exact implemented scope and gaps.
- Historical setup notes in `FEATURE-SETUP.md` describe v2 only. Supabase instructions
  in this README and `docs/SUPABASE.md` take precedence.
