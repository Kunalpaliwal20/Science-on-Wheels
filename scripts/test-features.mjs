import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { readdirSync } from 'node:fs';
import { root } from './sqlite-test-schema.mjs';
const cli = join(root, 'node_modules/prisma/build/index.js');
const safePg = 'postgresql://test:test@127.0.0.1:1/test';
const env = { ...process.env, DATABASE_URL: 'file:./isolated-test.db', DIRECT_URL: safePg, SOW_SQLITE_TEST: '1', NODE_ENV: 'test', JWT_SECRET: 'test-only-secret-for-feature-suite-2026-please-do-not-use' };
function run(args, childEnv = env) {
  const result = spawnSync(process.execPath, args, { cwd: root, env: childEnv, stdio: 'inherit' });
  if (result.error || result.status !== 0) throw new Error('Test command failed');
}
try {
  run([cli, 'generate', '--schema', '.cache/schema.test.prisma']);
  const serviceTests = readdirSync(join(root,'apps/api/src/services')).filter(f=>f.endsWith('.test.ts')).map(f=>`apps/api/src/services/${f}`);
   run(['--import', 'tsx', '--test', '--test-concurrency=1', ...serviceTests, 'apps/api/src/routes/quizzes.test.ts', 'apps/api/src/integration.test.ts', 'apps/api/src/group2.integration.test.ts', 'apps/api/src/demoSeed.integration.test.ts', 'apps/api/src/schoolIdentity.integration.test.ts']);
} catch {
  process.exitCode = 1;
} finally {
  try { run([cli, 'generate', '--schema', 'prisma/schema.prisma'], { ...env, DATABASE_URL: safePg, DIRECT_URL: safePg }); }
  catch { console.error('PostgreSQL client restoration failed. Run npm run db:generate before starting the API.'); process.exitCode = 1; }
}
