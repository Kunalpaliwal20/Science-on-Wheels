# Open the correct package

**Release:** Group 2 · Studio 03 · version 3.0.0.

1. Extract the ZIP into a **new folder**, not over an older running project.
2. In Antigravity, open the extracted folder containing `package.json`, `apps`,
   `prisma` and this file. Do not open the old project in another tab and run it.
3. Stop the old API/Vite terminals. Install with `npm ci` (Node 22.13+).
4. Run `npm run dev:web` to inspect the public design. The landing headline is
   **A world of wonder. Now on wheels.** The browser title contains **Group 2
   Studio 03**. The CSS now includes `studio.css` for all newer page compositions.
5. To use database-backed workflows, create a new Supabase project and configure
   the backend as documented in `docs/SUPABASE.md`. Public design can render
   without it; login, saving, games and reports require the API/database.
6. Keep the two database URLs and JWT secret in your private server environment.
   Never paste credentials into chat or put them into `VITE_*` variables.
7. Review migrations with `npm run db:migrate`; explicitly apply only to the
   intended empty project with `npm run db:migrate -- --apply-reviewed`.
8. Import an authorized backup only after a successful dry run. Never seed demo
   records before import. The transfer refuses a nonempty target.
9. Start the full app with `npm run dev` and open http://localhost:5173.

## Admin demonstration path

Create a school account and event → approve the school's registration → create
student/teacher profiles → assign experiments and review safety/material readiness
→ start event → record attendance, observations and experiment sessions → complete
event → issue certificate → verify its public link.

Create/publish learning resources → assign PRE and POST activities to an event →
submit responses under participant profiles → review scores → inspect paired
learning evidence. Send an in-app announcement and verify its read receipt.

Collect separate student/teacher/staff feedback → generate a monthly snapshot →
download CSV/JSON or print. Use Impact & planning for daily/annual snapshots and
clearly labelled baseline planning recommendations.

## Not performed on your behalf

No Supabase account/project creation, password entry, live migration, data import
or deployment. Those require your authenticated project and private connection
configuration. Do not mistake an offline passing test for a live Supabase check.
