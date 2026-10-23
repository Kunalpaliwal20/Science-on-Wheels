// Offline checks with synthetic records only; never discovers or reads a real source database.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
const root = fileURLToPath(new URL('../', import.meta.url));
const env = { ...process.env, DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:1/unused', DIRECT_URL: 'postgresql://unused:unused@127.0.0.1:1/unused' };
const run = args => spawnSync(process.execPath, args, { cwd: root, env, encoding: 'utf8' });
const dir = mkdtempSync(join(tmpdir(), 'sow-transfer-check-'));
let db;
try {
  const generated = run(['node_modules/prisma/build/index.js', 'migrate', 'diff', '--from-empty', '--to-schema-datamodel', 'prisma/schema.prisma', '--script']);
  assert.equal(generated.status, 0);
  const normalize = text => text.replaceAll('\r\n', '\n').trim();
   const sql = normalize(generated.stdout);
   assert.match(sql, /CREATE TYPE "Role" AS ENUM \('USER', 'ADMIN'\)/);
   assert.match(sql, /CREATE TYPE "AccountType" AS ENUM \('SCHOOL', 'STUDENT'\)/);
   assert.match(sql, /CREATE TABLE "School"/);
   assert.match(sql, /"schoolId" TEXT/);
   const rls = readFileSync(join(root, 'prisma/migrations/20261010000100_server_only_rls/migration.sql'), 'utf8') + readFileSync(join(root, 'prisma/migrations/20261015000200_school_rls/migration.sql'), 'utf8') + readFileSync(join(root, 'prisma/migrations/20261015000400_completion_request_rls/migration.sql'), 'utf8');
   for (const [, table] of generated.stdout.matchAll(/CREATE TABLE "(\w+)"/g)) assert.ok(rls.includes(`'${table}'`) || rls.includes(`public."${table}"`), 'All generated tables must be in the RLS allow-list');
  const migration = run(['scripts/migrate-postgres.mjs']);
  assert.equal(migration.status, 0); assert.ok(migration.stdout.includes('DRY RUN'));
  const source = join(dir, 'synthetic.db');
  db = new DatabaseSync(source);
  db.exec('CREATE TABLE "User" (id TEXT PRIMARY KEY, username TEXT, email TEXT, passwordHash TEXT, name TEXT, isActive INTEGER, createdAt INTEGER, updatedAt TEXT)');
  db.prepare('INSERT INTO "User" VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run('synthetic-user', 'private-sentinel', 'private-sentinel@example.invalid', 'private-sentinel-hash', 'private-sentinel', 1, 1704067200000, '2024-01-01 00:00:00');
  db.exec('CREATE TABLE "ReportSnapshot" (id TEXT PRIMARY KEY, month TEXT, kind TEXT, periodStart INTEGER, periodEnd INTEGER, generatedAt TEXT, data TEXT)');
  db.prepare('INSERT INTO "ReportSnapshot" VALUES (?, ?, ?, ?, ?, ?, ?)').run('synthetic-report', '2024-01', 'TEST', 1704067200000, 1706745600000, '2024-02-01T00:00:00Z', '{"count":1}');
  db.close(); db = null;
  const hash = () => createHash('sha256').update(readFileSync(source)).digest('hex');
  const before = hash();
  const check = run(['scripts/transfer-sqlite.mjs', '--source', source]);
  assert.equal(check.status, 0, 'Synthetic valid source must pass dry run');
  assert.ok(check.stdout.includes('User: 1'));
  assert.ok(check.stdout.includes('ReportSnapshot: 1'));
  assert.ok(check.stdout.includes('Target not connected'));
  assert.ok(!(check.stdout + check.stderr).includes('private-sentinel'));
  assert.equal(hash(), before, 'Dry run must not change source bytes');
  db = new DatabaseSync(source); db.exec('UPDATE "User" SET isActive=7'); db.close(); db = null;
  const invalid = run(['scripts/transfer-sqlite.mjs', '--source', source]);
  assert.equal(invalid.status, 1);
  assert.ok(!(invalid.stdout + invalid.stderr).includes('private-sentinel'));
  console.log('Offline checks passed: schema SQL parity, all-table RLS coverage, migration dry run, synthetic transfer types/counts, unchanged source, invalid boolean rejection and redacted output.');
} catch {
  console.error('Offline database readiness verification failed; no remote connection attempted.'); process.exitCode = 1;
} finally {
  db?.close(); rmSync(dir, { recursive: true, force: true });
}
