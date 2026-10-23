# Science on Wheel 3.0 — Supabase PostgreSQL readiness

This is a **prepared migration**, not a deployed database. No Supabase project has
been created or contacted. Supabase supplies PostgreSQL storage; the existing
Prisma + Express users, password hashes, JWT login and USER/ADMIN authorization
remain authoritative. Do not enable Supabase Auth as a replacement for these accounts.

## 1. Provision and configure manually

An authorized operator creates an empty Supabase project in the desired region.
Copy connection strings from **Connect** in its dashboard, replacing the placeholders
in `.env.example` in the server's secret environment. Password special characters
must be percent-encoded. Keep environment files and database backups outside source control.

* `DATABASE_URL`: transaction pooler, normally port **6543**, with
  `pgbouncer=true&connection_limit=5&sslmode=require`, for the API's runtime Prisma
  connection. Use the dashboard's actual host and `postgres.PROJECT_REF` username.
* `DIRECT_URL`: direct database, normally `db.PROJECT_REF.supabase.co:5432`, for
  migrations and data transfer. Direct connections may require IPv6. For an IPv4
  network use the dashboard's **session pooler on port 5432**, with its pooler host
  and `postgres.PROJECT_REF` username, and **without** `pgbouncer=true`.
* Keep both URLs and `JWT_SECRET` exclusively on the API/server. Never use `VITE_`
  prefixes for them, nor embed a database password, service-role key or JWT secret
  into the web bundle. This application does not need a Supabase service-role key
  or browser Supabase SDK. Browser configuration remains only the API/socket URLs.

The supplied grants use Supabase's privileged `postgres` database role, kept only
on the backend. RLS is enabled on all 29 application tables, ordinary table access
is revoked from PUBLIC/anon/authenticated/service_role, and restrictive deny
policies protect anon/authenticated even if a permissive policy is later added.
The trusted owner bypasses RLS: Express must enforce ownership and admin checks.
For production role separation, have a DBA provision a server-only login with
appropriate BYPASSRLS capability and explicitly grant its required table privileges;
the supplied migration does not create credentials or grant arbitrary new roles.
Repeat default-privilege restrictions for any alternate migration owner.

Certificates have no public direct-table policy. Public verification uses the API's
minimal verifier response, never direct certificate/profile queries.

## 2. Review and apply only to an empty application database

1. Read both SQL files in `prisma/migrations`: the complete PostgreSQL initial
   schema, followed by the server-only RLS/grants migration. The old incomplete
   PostgreSQL migration is preserved unchanged under `docs/legacy/`; it is not an
   active migration. **Do not deploy this reset migration history onto an existing
   PostgreSQL application database.** That needs a separately reviewed baseline plan.
2. `npm run db:migrate` is an offline **dry run**: it prints instructions, opens no
   connection and applies nothing. `db:sync` is also review-only by default.
3. Verify manually that the destination has no application tables/data and take any
   required backups. Review the SQL and target connection. To apply explicitly:
   `npm run db:migrate -- --apply-reviewed`. This calls `prisma migrate deploy` using
   Prisma's `DIRECT_URL`. It is the first step here that connects to the target.
   Prisma tracks both migrations. Do not paste only the schema SQL and assume RLS
   is present. `_prisma_migrations` exists when the second migration runs.
4. Verify table counts, indexes/foreign keys, RLS and grants with an authorized SQL
   client. Confirm anon/authenticated cannot SELECT/INSERT/UPDATE/DELETE any app
   table, and that the backend role can perform required operations. Run API
   authentication, tenant isolation, reports and certificate-verification smoke tests.
5. Transfer legacy data (below), or separately review development seed behavior.
   Do not seed before a transfer: the importer requires **every** target app table empty.

`npm run db:initial-sql` generated the checked-in initial migration using Prisma
`migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`.
That operation uses dummy loopback URLs and does not contact a database. It refuses
to overwrite existing migration history. Future schema changes require new,
reviewed migrations and RLS for every added application table.

## 3. Non-destructive SQLite transfer

Requirements: Node **22.13+** with built-in `node:sqlite` (experimental warning on
Node 22), installed project dependencies, and the generated **PostgreSQL** Prisma
client (`npm run db:generate`). No external SQLite dependency or Python bridge is
needed. Stop source application writes and supply an authorized backup/snapshot.
SQLite is opened read-only; no private source file is located or read automatically.

```powershell
# Absolute, explicitly authorized source path. Dry run never connects to a target.
npm run db:transfer -- --source "C:\authorized-backups\science-on-wheel.db"

# After reviewing counts and deploying both migrations to an EMPTY target:
# Set DIRECT_URL privately in this shell's environment; do not put it in a command log.
npm run db:transfer -- --source "C:\authorized-backups\science-on-wheel.db" --apply
```

The importer intentionally does **not** load `.env` files. Only explicit `--apply`
and an environment `DIRECT_URL` permit a connection; port 6543/transaction-pooler
URLs are refused. It reads a consistent SQLite transaction snapshot, checks SQLite
integrity/FKs, Prisma field types, enum values, IDs/unique keys and model relations,
plus important scalar user/event references. JSON columns are parsed; booleans
accept only 0/1/true/false. Dates accept Prisma epoch milliseconds, ISO timestamps
with explicit zones, or SQLite UTC date-time strings. Existing IDs, timestamps,
password hashes and JSON content are retained. No users are re-created through Auth.

All models are ordered by dependencies. The apply step takes write-blocking locks
on every application table, requires every table to have zero rows, inserts in one
serializable transaction, verifies exact per-model counts and commits atomically.
Existing target rows cause a rollback: there is no upsert, truncation or overwrite.
Only counts and stage-level redacted failures are printed; record contents, paths,
database URLs, hashes and raw Prisma errors are never printed or dumped into files.

### Transfer limits

* This is an in-memory, small/medium-dataset importer, not a streaming ETL engine.
  The target transaction has a five-minute timeout; it can lock tables for that
  duration. Large datasets need a separately reviewed streaming/staging workflow.
* Added tables absent from an older SQLite schema are treated as empty. Missing
  optional/defaulted fields can use canonical defaults, but missing IDs, required
  historical timestamps or required fields without defaults stop the import.
* Nonempty unknown tables, extra source columns, duplicate keys, unsupported value
  formats, orphan references and dependency cycles stop the transfer rather than
  silently discarding data. Review legacy anomalies in an authorized private tool.
  Soft-reference validation can reject historic deleted-user references that SQLite
  previously permitted. No automatic repair of private data is attempted.
* JSON-valued string fields remain strings. Prisma `Json` columns retain JSON
  values; SQL NULL is rejected for required JSON. Epoch seconds are not a supported
  timestamp format; normalize them in a separately reviewed backup before importing.
* No uploads/object-storage files, SQLite triggers, custom indexes or unmodeled
  tables are copied. Modelled records only. Traffic must remain stopped until
  destination checks pass. In an ambiguous network failure, inspect destination
  counts before retrying; a committed import will refuse a second apply.

## 4. Isolated local tests

`npm run db:test-schema` derives `.cache/schema.test.prisma` from the canonical
PostgreSQL schema, changing only its datasource provider and removing `directUrl`.
`npm run test:features` generates the SQLite client, runs existing tests using their
own temporary SQLite files, and restores the PostgreSQL client in `finally`, even
on a test failure. It replaces inherited connection URLs with safe local dummy
values and cannot connect to a real database. Stop API/dev processes while running
this command because Prisma client generation is shared; do not run builds/client
generation concurrently. If the process is forcibly terminated, run
`npm run db:generate` before restarting the API.

SQLite tests exercise application behavior, **not** PostgreSQL enum/date/JSON
semantics, pooler compatibility, migration deployment or Supabase RLS. Those checks
remain pending on a manually provisioned disposable PostgreSQL/Supabase project.

`npm run db:verify-offline` additionally checks initial SQL/schema parity, all-table
RLS list coverage, the migration dry-run path, and a synthetic read-only SQLite
transfer (dates/JSON/boolean conversion, counts, unchanged source bytes, invalid
boolean rejection and redacted output). Its fixture is created in the OS temporary
directory and deleted afterward. It does not connect to PostgreSQL or open private data.
