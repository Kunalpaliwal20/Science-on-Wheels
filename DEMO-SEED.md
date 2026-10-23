# Development demo data

The demo dataset is explicit and never runs as part of startup or migrations. This is the normal **complete development demo** path, separate from `npm run db:seed` (the original Prisma catalog seed). First configure a disposable development PostgreSQL database in the root `.env` (or shell `DATABASE_URL`), run `npm run db:generate`, and apply the reviewed schema as described in `README.md`. Do not run the catalog seed first. The demo command loads `apps/api/.env` before the root `.env`; explicit shell variables take priority. Use a disposable, empty development database only:

```powershell
$env:NODE_ENV='development'; $env:DEMO_SEED='true'; npm run db:seed:demo
```

The command requires `NODE_ENV=development` and `DEMO_SEED=true` and refuses to run when any application table already contains records. It creates school accounts, three student accounts, an administrator, 20 participant profiles, 15 events, 15 experiments, registrations, attendance, readiness checks, sessions, school and student feedback, resources, assignments/submissions, six playable virtual experiment games with verified scores for school and student accounts, and quiz attempts. Ten completed events plus PRESENT attendance and scored, reviewed submissions are included so the Admin → Learning & certificates screen has eligible dummy records for testing certificate issuance. The seed checks persisted certificate eligibility before reporting success.

Start `npm run dev`, sign in as `demo-1` / `ScienceDemo2026!`, then open **Admin → Learning & certificates → certificates**. For a known pair choose **Demo Science Visit 2** and **Demo Learner 2** for a top-student or school-participation certificate; choose **Demo Science Visit 1** and **Demo Learner 1** for a teacher-volunteer certificate. Each participant/event pair supports one certificate, so use a fresh pair to try another type. No override is needed. Student login: `student-demo-1` / `ScienceDemo2026!`. Change or remove demo credentials before sharing a development environment.
