import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('DRY RUN: no database connection. Review prisma/migrations and docs/SUPABASE.md. After backup and empty-project verification, explicitly run npm run db:migrate -- --apply-reviewed.');
} else if (args.length === 1 && args[0] === '--apply-reviewed') {
  const result = spawnSync(process.execPath, [resolve(root, 'node_modules/prisma/build/index.js'), 'migrate', 'deploy', '--schema', 'prisma/schema.prisma'], { cwd: root, env: process.env, stdio: 'pipe' });
  if (result.status !== 0 || result.error) { console.error('Migration failed; details suppressed to protect connection information. Inspect migration state using authorized tooling.'); process.exitCode = 1; }
  else console.log('Reviewed migrations applied. Verify grants and application behavior before enabling traffic.');
} else { console.error('Unsupported arguments. No connection made.'); process.exitCode = 1; }
