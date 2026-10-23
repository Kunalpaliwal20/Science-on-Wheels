# Group 2 feature coverage — release 3.0

This inventory describes implemented code, not certification of production readiness.
Cloud database connection and browser acceptance remain separate checks.

| # | Module | Implemented in this release | Boundary / remaining |
|---|---|---|---|
|1|Student & Teacher Management|Owned student/teacher profiles, grade/section/specialism, archive, search, attendance/session/assignment/certificate history|Profiles managed by coordinator accounts, not separate student authentication; no school-enrolment import|
|2|Experiment Management|Central CRUD library, topics/objectives/materials/procedures/safety/class/duration; inactive protection|Teacher safety review required; no inferred chemical hazard classifications|
|3|Event Management|School/date/status, registrations and approval, assigned experiment sequence/objectives/timing/grade/facilitator|School identity currently name-based in event data; ambiguity must be reviewed|
|4|Readiness|Evidence-backed safety/material reviews, programme changes invalidate readiness, guarded start/complete|Human reviews, not laboratory compliance certification|
|5|Execution & Attendance|PRESENT/ABSENT/EXCUSED records, classroom learning/safety notes, access checks|No biometric/QR attendance or automatic physical-presence proof|
|6|Experiment Sessions|Actual experiment, named owned participants, elapsed minutes, staff effectiveness score|Effectiveness is staff assessment, not measured causal impact|
|7|Learning & Engagement|PRE/POST/FOLLOW_UP assignments, due dates, submission/review/score/history|Coordinator submits on behalf of participants; no offline sync|
|8|Gamification & Certificates|Six interactive games, server scores, XP/levels/badges/history, eligibility-based certificate issuance, revocation, public verifier, text download and print|No PDF-generation service or QR generator; practice games not cheat-proof exams|
|9|Feedback|Separate student/teacher/staff questionnaires with service ratings and role-specific fields; admin detail view|Self-described respondent type, not verified identity; no inferred sensitive attributes|
|10|Content|Quiz bank, games metadata, experiment guides, draft/published text/worksheets/approved video links, resource revisions and printable downloads|No Supabase Storage upload pipeline; revisions are separate rows, not a full editorial CMS|
|11|Communications|Targeted announcements/reminders, review/certificate notifications, user inbox and read receipts|In-app only; no scheduled email/SMS/push|
|12|Dashboards & Reports|Live estimates, saved monthly/month-to-date snapshots, browser catch-up, daily/annual reports, CSV/JSON/print exports|Unattended scheduling remains unconfigured; backend must be running|
|13|Impact Analytics|Actual attendance/session summaries, reviewed paired PRE/POST comparisons, trends and sample warnings|Descriptive evidence, not causal evaluation; historical mutable fields limitations disclosed|
|14|Intelligent Support|Explainable school support score, event programme previews, subject/school teacher-candidate groups, material references|Rules not trained AI; no autonomous planning/allocation, staffing availability not known|
|15|Predictive Analytics|Demand moving-average baseline, historical-coverage gates, matching backtest error, service-coverage opportunities|Partial: no predictive inventory, optimized geographic routing or trained demand model|

## Small UX and integrity details

- School/state/city suggestions with manual entry retained; partial directories labelled.
- No automatic account access from choosing an existing school label.
- Required safety text and materials evidence before event execution.
- Native labelled form controls, loading/errors, empty states, disable-during-save,
  ownership checks and no missing-data averages silently changed to zero.
- Default game records do not overwrite administrator edits; replay-safe scoring.
- Certificate verification exposes no participant names, schools or emails.
- Participant archives and closed event records preserve history.
- Quiz answer keys are returned after submission rather than before answering.
- Public socket refresh signals contain no user/feedback records.
- Supabase uses server-only database credentials and restrictive browser-table access.

## Important deployment follow-up

Create/configure the new Supabase project; apply reviewed SQL; test actual PostgreSQL
transactions, pooler behavior, effective RLS/grants and import on a disposable
target first. Review organizational child-data consent/retention, authentication
hardening, backups and identity verification before a public rollout. School-name
suggestions are not a verification system. School-account directory access is
self-only for USER; administrators provision and manage colleague logins. A future
verified institutional-membership workflow can safely broaden that access.
