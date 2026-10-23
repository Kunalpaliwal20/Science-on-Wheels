const API_BASE = 'http://localhost:4000/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`[${res.status}] ${path}: ${JSON.stringify(data)}`);
  }
  return data;
}

async function main() {
  console.log('--- 1. Authenticating Admin and User ---');
  const adminAuth = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin', password: 'Admin#Sow2026!' })
  });
  console.log('Admin logged in:', adminAuth.user?.name);

  const userAuth = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'user', password: 'School#User2026!' })
  });
  console.log('User logged in:', userAuth.user?.name, '| School:', userAuth.user?.schoolName, '| SchoolId:', userAuth.user?.schoolId);

  const adminHeaders = { Authorization: `Bearer ${adminAuth.token}` };
  const userHeaders = { Authorization: `Bearer ${userAuth.token}` };

  console.log('\n--- 2. Checking/Creating Student Participant for User ---');
  let participants = await request('/education/participants', { headers: userHeaders }).catch(() => []);
  let studentParticipant = participants.find(p => p.kind === 'STUDENT');

  if (!studentParticipant) {
    console.log('Creating student participant...');
    studentParticipant = await request('/education/participants', {
      method: 'POST',
      headers: userHeaders,
      body: JSON.stringify({
        name: 'Kunal Paliwal',
        kind: 'STUDENT',
        grade: '10th Grade'
      })
    });
  }
  console.log('Student Participant:', studentParticipant.name, `(ID: ${studentParticipant.id}, School: ${studentParticipant.schoolName})`);

  console.log('\n--- 3. Creating Dummy Event and Scheduling It ---');
  // First call GET /events as user to ensure user's school is initialized
  await request('/events', { headers: userHeaders });
  
  const scheduledDate = new Date(Date.now() + 86400000 * 2).toISOString();
  const event = await request('/events', {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({
      title: 'National Science Discovery Festival 2026',
      description: 'Hands-on robotics, mobile chemistry lab, and space science exploration.',
      schoolName: userAuth.user.schoolName,
      district: userAuth.user.district,
      state: userAuth.user.state,
      udiseCode: userAuth.user.udiseCode,
      scheduledDate,
      status: 'SCHEDULED'
    })
  });
  console.log('Dummy Event Created & Scheduled:', event.title, `(ID: ${event.id}, Status: ${event.status}, SchoolId: ${event.schoolId})`);

  console.log('\n--- 4. User Registers for Event & Admin Approves ---');
  const reg = await request(`/events/${event.id}/register`, {
    method: 'POST',
    headers: userHeaders,
    body: JSON.stringify({ notes: 'Registering science students cohort' })
  });
  console.log('User registered (ID: ' + reg.id + '), approving registration...');
  await request(`/events/registrations/${reg.id}`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'APPROVED' })
  });
  console.log('Registration APPROVED.');

  console.log('\n--- 5. Setting up Educational Programme and Readiness ---');
  const options = await request('/education/options', { headers: adminHeaders });
  let experiment = options.experiments?.[0];
  if (!experiment) {
    throw new Error('No active experiments available in database');
  }
  console.log('Using Experiment:', experiment.name, `(ID: ${experiment.id})`);

  // Add experiment to event programme
  await request(`/education/events/${event.id}/programme`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({
      experimentId: experiment.id,
      sequence: 1,
      objectives: 'Understand experimental principles and safety demonstrations',
      durationMins: 45
    })
  });
  console.log('Programme experiment added.');

  // Submit Safety readiness review
  await request(`/education/events/${event.id}/readiness`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({
      category: 'SAFETY',
      completed: true,
      evidence: 'Protective goggles, spill kits, and emergency protocol verified.'
    })
  });

  // Submit Materials readiness review
  await request(`/education/events/${event.id}/readiness`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({
      category: 'MATERIALS',
      completed: true,
      evidence: 'All required apparatus, power supplies, and worksheets verified in van.'
    })
  });
  console.log('Readiness checks completed (Safety & Materials).');

  console.log('\n--- 6. Starting Event (IN_PROGRESS) ---');
  const started = await request(`/education/events/${event.id}/status`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'IN_PROGRESS' })
  });
  console.log('Event status is now:', started.status);

  console.log('\n--- 7. Recording Participant Attendance (PRESENT) ---');
  const att = await request(`/education/events/${event.id}/attendance`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({
      participantId: studentParticipant.id,
      status: 'PRESENT'
    })
  });
  console.log('Participant attendance recorded:', att.status);

  console.log('\n--- 8. Completing the Event (COMPLETED) ---');
  const completed = await request(`/education/events/${event.id}/status`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'COMPLETED' })
  });
  console.log('Event status successfully updated to:', completed.status);

  console.log('\n--- 9. Generating Certificate with "Name of Certificate Holder" ---');
  const certificate = await request('/engagement/certificates', {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({
      eventId: event.id,
      participantId: studentParticipant.id,
      title: 'Science on Wheel · Participation',
      type: 'SCHOOL_PARTICIPATION',
      holderName: 'Kunal Paliwal'
    })
  });
  console.log('Certificate Issued:');
  console.log('  ID         :', certificate.id);
  console.log('  Title      :', certificate.title);
  console.log('  Type       :', certificate.type);
  console.log('  Public Code:', certificate.publicCode);

  console.log('\n--- 10. Verifying Certificate Section & Public Verification ---');
  const allCerts = await request('/engagement/certificates', { headers: adminHeaders });
  const myCert = allCerts.find(c => c.publicCode === certificate.publicCode || c.id === certificate.id);

  console.log('Certificate displayed in table:');
  console.log('  Certificate Title          :', myCert?.title);
  console.log('  Name of Certificate Holder :', myCert?.participant?.name);
  console.log('  School                     :', myCert?.participant?.schoolName);
  console.log('  Type                       :', myCert?.type);
  console.log('  Issued Date                :', myCert?.issuedAt);
  console.log('  Status                     :', myCert?.revokedAt ? 'REVOKED' : 'VALID');

  const publicVerif = await request(`/engagement/verify/${certificate.publicCode}`);
  console.log('\nPublic Verification check for code', certificate.publicCode, ':', publicVerif);

  console.log('\n======================================================');
  console.log('>>> COMPLETE WORKFLOW SUCCESSFULLY EXECUTED AND VERIFIED <<<');
  console.log('======================================================');
}

main().catch(err => {
  console.error('Execution failed:', err);
  process.exit(1);
});
