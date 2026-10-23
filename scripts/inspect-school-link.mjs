import { PrismaClient } from '@prisma/client';

const client = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres.dbwzeykahixsximuofiu:%23Kunalp112%23@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres' } }
});

async function test() {
  const users = await client.user.findMany({ include: { school: true } });
  for (const u of users) {
    console.log(u.username, '| user.schoolName:', u.schoolName, '| school.name:', u.school?.name, '| school.id:', u.school?.id);
  }
  const events = await client.event.findMany({ include: { school: true } });
  for (const e of events) {
    console.log(e.title, '| event.schoolName:', e.schoolName, '| school.name:', e.school?.name, '| school.id:', e.school?.id);
  }
  await client.$disconnect();
}
test();
