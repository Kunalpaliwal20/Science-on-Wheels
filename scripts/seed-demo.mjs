import { Prisma, PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

config({ path: fileURLToPath(new URL('../apps/api/.env', import.meta.url)), quiet: true });
config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

if (process.env.NODE_ENV !== 'development' || process.env.DEMO_SEED !== 'true') {
  throw new Error('Demo seed is development-only. Run with NODE_ENV=development DEMO_SEED=true.');
}
const prisma = new PrismaClient();
try {
  for (const model of Prisma.dmmf.datamodel.models) {
    const delegate = model.name[0].toLowerCase() + model.name.slice(1);
    if (await prisma[delegate].count() > 0) throw new Error('Refusing demo seed: database is not empty. Use a disposable development database.');
  }
  const passwordHash = await bcrypt.hash('ScienceDemo2026!', 10);
    const users = await Promise.all(Array.from({ length: 12 }, (_, i) => prisma.user.create({ data: { username: `demo-${i + 1}`, email: `demo-${i + 1}@science.local`, passwordHash, name: `Demo Coordinator ${i + 1}`, schoolName: `Discovery School ${((i % 6) + 1)}`, district: ['Nagpur','Pune','Nashik','Mumbai','Wardha','Amravati'][i % 6], state: 'Maharashtra', udiseCode: `270000000${String(i + 1).padStart(2,'0')}`, cityVillage: ['Nagpur','Pune','Nashik','Mumbai','Wardha','Amravati'][i % 6], pinCode: `44000${String(i + 1).padStart(2,'0')}`, role: i === 0 ? 'ADMIN' : 'USER', accountType: 'SCHOOL' } })));
    const schoolIds = await Promise.all(users.slice(0, 6).map(async user => (await prisma.school.upsert({ where: { identityKey: `udise:${user.udiseCode.toLowerCase()}` }, create: { identityKey: `udise:${user.udiseCode.toLowerCase()}`, udiseCode: user.udiseCode, name: user.schoolName, district: user.district, state: user.state }, update: {} })).id));
    await Promise.all(users.map((user, i) => prisma.user.update({ where: { id: user.id }, data: { schoolId: schoolIds[i % 6] } })));
    const students = await Promise.all(Array.from({ length: 3 }, (_, i) => prisma.user.create({ data: { username: `student-demo-${i + 1}`, email: `student-demo-${i + 1}@science.local`, passwordHash, name: `Demo Student ${i + 1}`, role: 'USER', accountType: 'STUDENT' } })));
   const experiments = await Promise.all(Array.from({ length: 15 }, (_, i) => prisma.experiment.create({ data: { name: `Demo investigation ${i + 1}`, subject: ['Physics', 'Chemistry', 'Zoology','Botany','Mathematics'][i % 5], classRange: ['Class V to VII','Class VIII to XI'][i % 2], topic: ['Light and motion','Safe reactions','Living systems','Plant science','Measurement'][i % 5], description: 'Development demonstration experiment.', objective: 'Observe and record a measurable change.', procedure: 'Follow the supervised worksheet and teacher safety guidance.', materials: 'Safe classroom materials; virtual mode available.', learningInfo: 'Connect observation to evidence.', safety: 'Teacher supervision required; use approved classroom quantities only.', durationMins: 15 + (i % 4) * 10 } })));
    const events = await Promise.all(Array.from({ length: 15 }, (_, i) => prisma.event.create({ data: { title: `Demo Science Visit ${i + 1}`, schoolId: schoolIds[i % 6], schoolName: `Discovery School ${((i % 6) + 1)}`, district: ['Nagpur','Pune','Nashik','Mumbai','Wardha','Amravati'][i % 6], state:'Maharashtra', status: i < 10 ? 'COMPLETED' : i < 13 ? 'SCHEDULED' : 'REQUESTED', scheduledDate: new Date(Date.now() - (i < 10 ? i + 1 : -i) * 86400000), description:'Seeded development visit. Replace with real programme data.' } })));
    const participants = await Promise.all(Array.from({ length: 24 }, (_, i) => {
      const owner = users[(i % 6) + 1];
      return prisma.participant.create({ data: { ownerId: owner.id, schoolId: schoolIds[i % 6], kind: i % 5 === 0 ? 'TEACHER' : 'STUDENT', name: `Demo Learner ${i + 1}`, schoolName: owner.schoolName, udiseCode: owner.udiseCode, grade: `Class ${5 + (i % 6)}`, section: ['A','B','C'][i % 3], subject: i % 5 === 0 ? ['Physics','Chemistry','Mathematics'][i % 3] : null } });
    }));
   await Promise.all(events.slice(0, 12).map((event, i) => prisma.eventRegistration.create({ data: { eventId: event.id, userId: users[(i % 11) + 1].id, status: i < 10 ? 'APPROVED' : 'PENDING', notes:'Seeded development registration.' } })));
    const participantsForEvent = event => participants.filter(participant => participant.schoolName === event.schoolName);
    const attendance = await Promise.all(events.slice(0, 10).flatMap((event, i) => participantsForEvent(event).slice(0, 2).map((participant, j) => prisma.attendance.create({ data: { eventId:event.id, participantId:participant.id, status:j === 1 && i % 3 === 0 ? 'ABSENT' : 'PRESENT', recordedBy:users[0].id } }))));
   await Promise.all(events.slice(0, 10).map((event, i) => prisma.programExperiment.create({ data:{ eventId:event.id, experimentId:experiments[i].id, sequence:1, objectives:experiments[i].objective, durationMins:experiments[i].durationMins || 20, targetGrade:'Class V to VII', facilitator:'Demo Science Team' } })));
   await Promise.all(events.slice(0, 10).flatMap(event => [prisma.readinessCheck.create({data:{eventId:event.id,category:'SAFETY',label:'Safety review',completed:true,evidence:'Reviewed seeded safety note',reviewedBy:users[0].id}}),prisma.readinessCheck.create({data:{eventId:event.id,category:'MATERIALS',label:'Materials checklist',completed:true,evidence:'Reviewed seeded materials note',reviewedBy:users[0].id}})]));
    const sessions = await Promise.all(events.slice(0, 10).map((event, i) => prisma.experimentSession.create({ data:{eventId:event.id,experimentId:experiments[i].id,durationMins:20 + i,effectiveness:3 + (i % 3),participantNote:'Seeded classroom session.',participants:{create:participantsForEvent(event).slice(0, 1).map(participant=>({participantId:participant.id}))}} }))); 
    const feedback = await Promise.all(Array.from({length:15},(_,i)=>prisma.feedback.create({data:{userId:users[(i%11)+1].id,eventId:events[i%10].id,overallRating:3+(i%3),respondentRole:['STUDENT','TEACHER','STAFF'][i%3],comments:'Seeded development feedback for report and UI testing.',gamesRating:3+(i%3),quizRating:3+(i%3),experimentRating:4}})));
    await Promise.all(students.map((student, i) => prisma.feedback.create({ data: { userId: student.id, overallRating: 4, respondentRole: 'STUDENT', comments: `Demo learner feedback ${i + 1}.`, gamesRating: 4, quizRating: 4, experimentRating: 4 } })));
   const resources = await Promise.all(Array.from({length:12},(_,i)=>prisma.learningResource.create({data:{authorId:users[0].id,title:`Demo worksheet ${i+1}`,kind:i%3===0?'VIDEO':i%3===1?'WORKSHEET':'TEXT',subject:['Physics','Chemistry','Mathematics'][i%3],grade:`Class ${5+i%5}`,body:'Seeded learning content for development only.',safetyLevel:i%3===0?'DEMONSTRATION_ONLY':'SUPERVISED',isPublished:true}})));
    const assignments = await Promise.all(Array.from({length:12},(_,i)=>prisma.learningAssignment.create({data:{createdBy:users[0].id,eventId:events[i%10].id,resourceId:resources[i].id,title:`Demo ${i%2?'post':'pre'} visit reflection ${i+1}`,instructions:'Record one observation and one question.',phase:i%2?'POST':'PRE',schoolId:events[i%10].schoolId,schoolName:events[i%10].schoolName,maxScore:10,isPublished:true}})));
    await Promise.all(assignments.map((assignment,i)=>prisma.assignmentSubmission.create({data:{assignmentId:assignment.id,participantId:participantsForEvent(events[i%10])[0].id,response:'Seeded development response.',score:6+(i%5),review:'Seeded teacher review.',reviewedBy:users[0].id,reviewedAt:new Date()}})));
    const gameCatalog = [
      ['Orbit & Gravity Slingshot', 'orbital-slingshot', 'Astronomy', '🪐', 'Medium'],
      ['Subatomic Element Synthesizer', 'atom-builder', 'Chemistry', '⚛️', 'Medium'],
      ['DNA Codon & Protein Lab', 'dna-synthesizer', 'Biology', '🧬', 'Easy'],
      ['Kinetic Rollercoaster & Energy Lab', 'kinetic-rollercoaster', 'Physics', '🎢', 'Medium'],
      ['Magma Chamber & Gas Laws', 'volcano-gas-laws', 'Earth Science', '🌋', 'Hard'],
      ['Apex Biosphere Predator-Prey Lab', 'ecosystem-balance', 'Ecology', '🦁', 'Easy']
    ];
    const games = await Promise.all(gameCatalog.map(([title,slug,subject,icon,difficulty],i)=>prisma.game.create({data:{title,slug,subject,description:'Server-verified virtual experiment with guided materials, quantities, safe setup and a timed challenge.',instructions:'Read the materials and safety notes, adjust the virtual controls, record your result before the timer expires.',difficulty,maxScore:100,xpReward:50+(i%4)*10,icon,isActive:true,experimentId:experiments[i].id}})));
     await Promise.all(Array.from({length:18},(_,i)=>prisma.gameScore.create({data:{userId:users[(i%11)+1].id,gameId:games[i%games.length].id,score:65+(i%30),xpEarned:35+(i%30),timeSpentSec:90+i}})));
     await Promise.all(students.flatMap((student, i) => Array.from({ length: 3 }, (_, j) => prisma.gameScore.create({ data: { userId: student.id, gameId: games[(i + j) % games.length].id, score: 72 + i + j, xpEarned: 40 + i + j, timeSpentSec: 100 + j } }))));
    await Promise.all(Array.from({length:12},(_,i)=>prisma.quizAttempt.create({data:{userId:users[(i%11)+1].id,score:6+(i%5),total:10}})));
    await Promise.all(students.map((student, i) => prisma.quizAttempt.create({ data: { userId: student.id, score: 7 + i, total: 10 } })));
     const [attendanceRelations, sessionRelations] = await Promise.all([
       prisma.attendance.findMany({ include: { event: { select: { schoolName: true } }, participant: { select: { schoolName: true } } } }),
       prisma.sessionParticipant.findMany({ include: { session: { include: { event: { select: { schoolName: true } } } }, participant: { select: { schoolName: true } } } })
     ]);
     if (attendanceRelations.some(row => row.event.schoolName !== row.participant.schoolName) || sessionRelations.some(row => row.session.event.schoolName !== row.participant.schoolName)) {
       throw new Error('Demo seed verification failed: attendance and session participants must match their event school.');
     }
     const eligibleDemoRecords = await prisma.attendance.count({ where: { status: 'PRESENT', event: { status: 'COMPLETED' }, participant: { submissions: { some: { score: { not: null }, reviewedAt: { not: null } } } } } });
    if (!eligibleDemoRecords) throw new Error('Demo seed verification failed: no completed-event participant has PRESENT attendance and reviewed evidence.');
    console.log(`Seeded ${users.length + students.length} users (${users.length - 1} school accounts, ${students.length} student accounts, 1 admin), ${participants.length} participant profiles, ${experiments.length} experiments, ${events.length} events, ${attendance.length} attendance rows, ${sessions.length} sessions, ${feedback.length + students.length} feedback rows, ${resources.length} resources, ${assignments.length} assignments, ${games.length} games, and ${12 + students.length} quiz attempts. Credentials: demo-1 / ScienceDemo2026! or student-demo-1 / ScienceDemo2026!`);
} finally { await prisma.$disconnect(); }
