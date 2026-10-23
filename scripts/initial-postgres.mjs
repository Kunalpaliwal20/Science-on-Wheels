import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const dir = join(root, 'prisma/migrations/20261010000000_initial_postgres');
if (existsSync(join(dir, 'migration.sql'))) { console.error('Initial SQL already exists; refusing to overwrite migration history.'); process.exitCode = 1; }
else {
  const env = { ...process.env, DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:1/unused', DIRECT_URL: 'postgresql://unused:unused@127.0.0.1:1/unused' };
  const sql = execFileSync(process.execPath, [join(root, 'node_modules/prisma/build/index.js'), 'migrate', 'diff', '--from-empty', '--to-schema-datamodel', 'prisma/schema.prisma', '--script'], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'migration.sql'), sql);
  console.log('Generated initial SQL locally from empty; no database connection.');
}
