# Science on Wheel — UI/UX redesign

## Design direction

Inspired by the supplied Evently image: near-black navy, violet/cyan/pink accents,
glass-like panels, editorial hero typography, colorful science cards and generous
spacing. Science on Wheel and Vijnan Bharati branding are retained. The hero uses
original local SVG artwork rather than the reference screenshot or remote imagery.

## Updated surfaces

- Homepage: navigation rail, responsive header, science portal artwork, discovery
  cards, initiative details and school-registration calls to action.
- Portal selection (`/login`), school login and admin login: split layouts,
  clear labels, password visibility controls and feedback states.
- Public and signed-in school registration: four-step progress, validation,
  password confirmation, review/edit actions and saving/error/success states.
- School and admin portals: shared navy surfaces, colorful cards, tables, forms,
  filters, science games, quizzes, profile and coordinator management.
- Functional portal-page search, active navigation and mobile-visible logout.
- Removed the fabricated notification count. Admin sync status reflects the
  socket connection instead of always claiming to be active.
- Shared dialogs have accessible names, Escape dismissal, focus containment and
  focus restoration. Reduced-motion settings are respected.

## Files to start with

- `apps/web/src/pages/Landing.tsx`, `apps/web/src/landing.css`
- `apps/web/public/science-portal.svg`
- `apps/web/src/auth-design.css` and the login/registration pages
- `apps/web/src/portal.css`, `apps/web/src/components/Layout.tsx`
- `apps/web/src/components/Modal.tsx`
- Inline theme-token updates throughout the school/admin pages and managers

## Run locally

From the project root:

```sh
npm ci
npm run dev:web
```

Open http://localhost:5173. The homepage and public forms render without a running
API. Account sign-in, saving registration, dashboards and other data operations
require the existing API/database setup described in `README.md`.

Private `.env` files and the supplied database were deliberately not copied into
this deliverable. Configure your own environment from `.env.example`.

## Verification performed

- `npm run build:web`: TypeScript and Vite production build passed.
- `node ui-smoke.mjs` from `apps/web`: 26 render smoke checks passed, covering
  20 school/admin views, 5 public/auth views and the shared dialog markup.
- Local preview HTTP response: 200.
- Vite reports a non-blocking JS chunk-size warning (approximately 528 kB before
  gzip). Route splitting is a potential future optimization.

The smoke checks render with synthetic test identity data; they do not call APIs,
verify form submissions, or exercise browser interactions. Browser visual checks
were attempted but the built-in browser timed out before opening a tab. Mobile
and desktop CSS is implemented but screenshot/layout verification remains open.
Live authentication, registration persistence and administrative workflows were
not tested because the API/database were not configured in this workspace.

## Recommended final acceptance check

1. Review `/`, `/login/user`, `/login/admin` and `/register` at phone and desktop widths.
2. Try empty/invalid registration details, Back, Edit, password visibility and final submission.
3. With your API running, sign in with both roles and check each sidebar destination.
4. Verify search, modal keyboard navigation, table scrolling and logout on mobile.

The existing backend and database schema are unchanged by the design work.
