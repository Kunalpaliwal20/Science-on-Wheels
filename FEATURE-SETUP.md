# Experiment games, activity tracking and monthly reports

> Historical v2 setup note. **Do not follow its SQLite startup/upgrade instructions
> for v3.** The current release uses Supabase PostgreSQL. Start with `START-HERE.md`
> and `docs/SUPABASE.md`; this file is retained as a record of the earlier delivery.

## What is included

Six local experiment challenges: Ohm's-law circuits, projectile motion, refraction,
acid/base neutralization, density ordering and food-chain ordering. Every built-in
game has a linked experiment record. Controls provide visual feedback; the server
scores submitted answers against a stored challenge and saves the result.

- Earn XP, unlock badges, advance levels and view personal history/leaderboard.
- Each 100 XP advances one level. Rewards are proportional to score and capped at
  100 XP per attempt. Replaying the same submission does not award additional XP.
- Attempts expire after 30 minutes. New challenges may earn new XP; these are
  educational practice games, not cheat-proof competitions or human verification.
- Old client-entered scores remain stored but no longer count toward verified
  progression or new reports. Existing XP may therefore appear lower. No legacy
  results are deleted by this upgrade.
- Unsupported old/custom slugs are clearly unavailable, rather than opening an
  unrelated simulation and accepting a self-selected score.

## Free reports: no API key required

In **Admin → Dashboard**, choose **Generate report** for this month to date.
In **Admin → Reports**, select a month or a saved snapshot.

Reports include sign-ins, participating accounts, verified game completions,
quiz performance, feedback/service ratings, school comparisons, page views,
visit-request measures and evidence-based improvement suggestions. Reports are
computed locally with explicit rules; they do not send school data to an AI vendor.

CSV and JSON downloads use authenticated requests. **Print / Save PDF** uses the
browser print dialog. Snapshots are stored in SQLite and can be read again later.
Generating again creates a new snapshot, not a replacement of an older report.

### Month-end behavior on localhost

The time zone is **Asia/Kolkata (IST)**. A closed month is the interval from its
first day at 00:00 to the next month's first day at 00:00, end exclusive.

While a **signed-in admin page is visible** and the API is running, the app checks
for missing closed-month snapshots. It checks at opening, on returning to the tab,
and at intervals while visible. At rollover, a new month key triggers catch-up.
Successful no-work checks are limited to once per five minutes; checks around
rollover normally occur within a minute, subject to browser timer throttling.

If the browser/computer/API was off at month-end, the next visible admin visit
generates the missing snapshots. Batches process up to 24 missing months at a time.
Database uniqueness prevents two admin tabs from saving duplicate monthly reports.

**Nothing runs when the computer/API is off.** There is no cron job, operating
system scheduler or paid external service. Exact unattended month-end execution
after deployment remains a separate automation/deployment decision.

An on-demand current-month snapshot ends at its generation timestamp. Future
months are rejected. A selected past month covers the full closed month.

## Tracking and interpretation

- Only allowlisted page paths are recorded: no search queries, field contents,
  passwords, keystrokes or report-download tokens are collected in analytics.
- Page views include public/anonymous traffic and admin traffic. Account-level
  activity metrics exclude administrators. Anonymous sessions are not verified people.
- Sign-ins are recorded server-side. A visible authenticated page sends a
  heartbeat every 30 seconds. Online estimates expire after two minutes without
  one; game-playing estimates also require an unfinished, owned, unexpired attempt.
- Logout clears presence. Multiple tabs/devices for one account are deduplicated;
  the latest heartbeat wins, so presence is an estimate rather than an attendance register.
- School accounts can represent teachers/coordinators or shared learners.
  Participation is a percentage of registered accounts, **not enrolled students**.
- School performance labels require at least five valid quiz attempts from three
  accounts. Small samples show **Insufficient evidence**, not a failing-school label.
- Scores from different game types are descriptive, not used to rank school quality.
- Historical logins/page views cannot be reconstructed. Reports show when tracking
  started and explain missing history. Legacy mutable profile/status information
  has limitations that are listed in every saved report.
- Activity and saved reports remain in the local database; plan retention and
  access policies with your organization before deploying to real learners.

## Local setup / upgrade

This project's actual Prisma schema uses SQLite. The supplied old PostgreSQL
migration folder and Docker files were not used for the tested local setup.

### New installation

1. Install Node.js 22+.
2. In the project folder run `npm ci`.
3. Copy `.env.example` to `.env`, keep the SQLite `DATABASE_URL`, and replace the
   `JWT_SECRET` placeholder with a unique random value. The API now loads this root
   file from workspace commands. Existing `apps/api/.env` and shell variables have
   priority; make sure they do not point at a different database.
4. Run `npm run db:generate`, then `npm run db:sync`.
5. For a new certificate-ready demo database only, follow [`DEMO-SEED.md`](DEMO-SEED.md):
   `$env:NODE_ENV='development'; $env:DEMO_SEED='true'; npm run db:seed:demo`.
   This is separate from the guarded `npm run db:seed` Prisma catalog seed and
   refuses production or any database with existing users. Replace the demo
   passwords before real use.
6. Run `npm run dev:local` and open http://localhost:5173.

`file:./science-on-wheel.db` resolves next to `prisma/schema.prisma`. Both the API
and Prisma CLI must use the same database URL. The optional legacy Python AI
service is not required for games or these reports.

### Existing local school database

Stop the API and back up your SQLite database before updating. Preserve your
private `.env`, database and account records; do not replace them with demo data.
Install dependencies, regenerate Prisma, and run `npm run db:sync` against the
backed-up database. **Do not add `--accept-data-loss`, run a reset, or seed demo
data into your existing school database.** If Prisma warns about destructive
changes or a provider mismatch, stop and review the upgrade instead.

New models: `GameAttempt`, `ActivityEvent`, `UserPresence`, `AnalyticsConfig`, and
`ReportSnapshot`. Game scores gain an optional unique attempt link. Built-in game
metadata is not overwritten; missing experiment links are initialized only once.
Deactivate a built-in/played game instead of deleting its learning history.

## Checks

From project root:

```sh
npm run db:generate
npm run build
npm run test:features
```

From `apps/web`:

```sh
node ui-smoke.mjs
```

Feature tests create and remove isolated temporary SQLite databases, not your
configured school database. They cover scoring, concurrent/replayed submissions,
expiry/ownership, XP persistence, login/page tracking, live presence, admin access,
snapshot persistence, exports, cutoff dates and month-end catch-up.

Browser interactions, visual game usability and the print/download dialog still
need a manual acceptance check. A render test is not a browser end-to-end test.

### Verification for this delivery

- API and web TypeScript/production builds passed with `npm run build`.
- All 16 feature tests passed with `npm run test:features`, including HTTP calls
  through the real Express app with a fresh temporary SQLite database.
- All 26 UI render smoke checks passed with `node ui-smoke.mjs`.
- Vite emitted a non-blocking JavaScript chunk-size warning (about 555 kB raw).
- The built-in browser required a website-access review before observation, so
  interactive browser/visual verification was not completed.
- No existing school database or private environment file was modified. Apply
  the schema update to your backed-up local database before using these features.
