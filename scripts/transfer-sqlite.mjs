// No dotenv loading, network connection, writes or source access until invoked.
// Uses Node 22.13+ node:sqlite, not an extra dependency. Only count summaries leave memory.
import { resolve, isAbsolute } from 'node:path';
import { statSync } from 'node:fs';
import { Prisma, PrismaClient } from '@prisma/client';

let db, target;
let stage = 'arguments';
const fail = () => { throw new Error('Validation failed'); };
const quote = (name) => `"${name.replaceAll('"', '""')}"`;
try {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const sourceIndex = args.indexOf('--source');
  if (sourceIndex < 0 || !args[sourceIndex + 1] || !isAbsolute(args[sourceIndex + 1])) fail();
  const remaining = args.filter((_, i) => i !== sourceIndex && i !== sourceIndex + 1);
  if (remaining.some(a => a !== '--apply') || remaining.length > 1) fail();
  const source = resolve(args[sourceIndex + 1]);
  stage = 'read-only source';
  if (!statSync(source).isFile()) fail();
  const { DatabaseSync } = await import('node:sqlite');
  db = new DatabaseSync(source, { readOnly: true });
  db.exec('PRAGMA query_only=ON; BEGIN');
  if (db.prepare('PRAGMA integrity_check').all().some(row => Object.values(row)[0] !== 'ok')) fail();
  if (db.prepare('PRAGMA foreign_key_check').all().length) fail();
  const models = Prisma.dmmf.datamodel.models;
  const enums = new Map(Prisma.dmmf.datamodel.enums.map(e => [e.name, new Set(e.values.map(v => v.name))]));
  const modelMap = new Map(models.map(m => [m.name, m]));
  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name));
  const expectedTables = new Set(models.map(m => m.dbName || m.name));
  for (const table of tables) {
    if (table !== '_prisma_migrations' && !expectedTables.has(table) && db.prepare(`SELECT count(*) AS n FROM ${quote(table)}`).get().n > 0) fail();
  }
  const data = new Map();
  function convert(field, value) {
    if (value === null) { if (field.isRequired) fail(); return null; }
    if (field.kind === 'enum') { if (!enums.get(field.type)?.has(value)) fail(); return value; }
    switch (field.type) {
      case 'Boolean': if (![0, 1, true, false].includes(value)) fail(); return Boolean(value);
      case 'DateTime': {
        // Prisma SQLite stores milliseconds; ISO strings and UTC SQLite datetime are accepted.
        let input = value;
        if (typeof value === 'bigint') input = Number(value);
        if (typeof value === 'string') {
          if (/^\d+$/.test(value)) input = Number(value);
          else if (/^\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:\.\d+)?$/.test(value)) input = value.replace(' ', 'T') + 'Z';
          else if (!/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(value)) fail();
        }
        const date = new Date(input); if (!Number.isFinite(date.getTime())) fail(); return date;
      }
      case 'Json': return typeof value === 'string' ? JSON.parse(value) : value;
      case 'Int': if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) fail(); return value;
      case 'Float': if (typeof value !== 'number' || !Number.isFinite(value)) fail(); return value;
      case 'String': if (typeof value !== 'string') fail(); return value;
      default: fail();
    }
  }
  stage = 'record validation';
  for (const model of models) {
    const table = model.dbName || model.name;
    const fields = model.fields.filter(f => f.kind !== 'object');
    const rows = tables.has(table) ? db.prepare(`SELECT * FROM ${quote(table)}`).all() : [];
    const allowed = new Set(fields.map(f => f.dbName || f.name));
    const records = rows.map(row => {
      if (Object.keys(row).some(key => !allowed.has(key))) fail();
      const record = {};
      for (const f of fields) {
        const key = f.dbName || f.name;
        if (!(key in row)) {
          // Never replace historical identifiers/times. New optional/defaulted fields may be omitted.
          if (f.isId || f.type === 'DateTime' && f.isRequired || f.isRequired && !f.hasDefaultValue) fail();
          continue;
        }
        record[f.name] = convert(f, row[key]);
      }
      return record;
    });
    const keys = [...fields.filter(f => f.isId || f.isUnique).map(f => [f.name]), ...model.uniqueFields, ...(model.primaryKey ? [model.primaryKey.fields] : [])];
    for (const key of keys) {
      const seen = new Set();
      for (const row of records) {
        if (key.some(f => row[f] == null)) continue;
        const value = JSON.stringify(key.map(f => row[f]));
        if (seen.has(value)) fail(); seen.add(value);
      }
    }
    data.set(model.name, records);
  }
  stage = 'foreign key validation';
  const dependencies = new Map(models.map(m => [m.name, new Set()]));
  for (const model of models) {
    const relations = model.fields.filter(f => f.kind === 'object' && f.relationFromFields?.length);
    // These legacy/new scalar references intentionally lack Prisma relations; still validate on transfer.
    const scalarRefs = {
      Notification: { userId: 'User' }, UserGamification: { userId: 'User' },
      Certificate: { eventId: 'Event', issuedBy: 'User' }, ClassroomLog: { authorId: 'User' },
      Announcement: { createdBy: 'User' }, ReadinessCheck: { reviewedBy: 'User' },
      Attendance: { recordedBy: 'User' }, AssignmentSubmission: { reviewedBy: 'User' },
      ReportSnapshot: { generatedBy: 'User' }
    }[model.name] || {};
    for (const [field, parent] of Object.entries(scalarRefs)) relations.push({ type: parent, relationFromFields: [field], relationToFields: ['id'] });
    for (const rel of relations) {
      if (!modelMap.has(rel.type)) fail();
      dependencies.get(model.name).add(rel.type);
      const parentKeys = new Set(data.get(rel.type).map(r => JSON.stringify(rel.relationToFields.map(f => r[f]))));
      for (const row of data.get(model.name)) {
        const values = rel.relationFromFields.map(f => row[f]);
        if (values.some(v => v == null)) continue;
        if (!parentKeys.has(JSON.stringify(values))) fail();
      }
    }
  }
  const ordered = [];
  while (ordered.length < models.length) {
    const next = models.find(m => !ordered.includes(m.name) && [...dependencies.get(m.name)].every(p => ordered.includes(p)));
    if (!next) fail(); ordered.push(next.name);
  }
  db.exec('ROLLBACK'); db.close(); db = null;
  for (const name of ordered) console.log(`${name}: ${data.get(name).length}`);
  if (!apply) console.log('DRY RUN passed source record, uniqueness and foreign-key checks. Target not connected; no writes.');
  else {
    stage = 'target preflight';
    // Use a direct/session connection, never a transaction pooler for a long import.
    const url = process.env.DIRECT_URL;
    if (!url || !/^postgres(?:ql)?:\/\//.test(url)) fail();
    const parsed = new URL(url);
    if (parsed.port === '6543' || parsed.searchParams.get('pgbouncer') === 'true') fail();
    target = new PrismaClient({ datasources: { db: { url } }, log: [] });
    stage = 'atomic empty-target transfer';
    await target.$transaction(async tx => {
      // Block concurrent writes before checking emptiness. Every table must exist (migrations applied).
      const names = models.map(m => `public.${quote(m.dbName || m.name)}`).join(', ');
      await tx.$executeRawUnsafe(`LOCK TABLE ${names} IN ACCESS EXCLUSIVE MODE`);
      for (const name of ordered) if (await tx[name[0].toLowerCase() + name.slice(1)].count() !== 0) fail();
      for (const name of ordered) {
        const delegate = tx[name[0].toLowerCase() + name.slice(1)];
        const model = modelMap.get(name);
        for (const row of data.get(name)) {
          const record = { ...row };
          for (const f of model.fields.filter(f => f.type === 'Json')) if (f.name in record && record[f.name] === null) record[f.name] = f.isRequired ? Prisma.JsonNull : Prisma.DbNull;
          await delegate.create({ data: record });
        }
        if (await delegate.count() !== data.get(name).length) fail();
      }
    }, { maxWait: 10000, timeout: 300000, isolationLevel: 'Serializable' });
    console.log('Atomic transfer committed; all per-model target counts match source counts.');
  }
} catch {
  console.error(`Transfer stopped during ${stage}; sensitive error details suppressed. No partial target transaction is committed. See docs/SUPABASE.md for supported source formats.`);
  process.exitCode = 1;
} finally {
  try { db?.close(); } catch {}
  if (target) await target.$disconnect().catch(() => {});
}
