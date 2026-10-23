import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../', import.meta.url));
export function generateTestSchema() {
  const schema = readFileSync(new URL('../prisma/schema.prisma', import.meta.url), 'utf8')
    .replace('provider = "postgresql"', 'provider = "sqlite"')
    .replace(/^\s*directUrl\s*=.*$/m, '');
  mkdirSync(new URL('../.cache/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../.cache/schema.test.prisma', import.meta.url), schema);
}
generateTestSchema();
