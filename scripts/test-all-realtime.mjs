import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { io } = require('socket.io-client');

async function testAllRealtime() {
  const adminRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin#Sow2026!' })
  });
  const { token: adminToken } = await adminRes.json();

  const userRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'user', password: 'School#User2026!' })
  });
  const { token: userToken } = await userRes.json();

  const userSocket = io('http://localhost:4000', {
    auth: { token: userToken }
  });

  const received = [];

  userSocket.on('data:changed', (event) => {
    console.log('[RealTime User Received]:', event);
    received.push(event.type);
  });

  await new Promise(r => setTimeout(r, 1000));

  // 1. Admin creates experiment
  console.log('Testing Experiment Creation...');
  const expRes = await fetch('http://localhost:4000/api/experiments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({
      subject: 'Physics',
      name: 'Realtime Experiment ' + Date.now(),
      topic: 'Realtime Topic',
      description: 'Testing realtime sync',
      objective: 'Verify realtime updates',
      procedure: 'Perform action',
      materials: 'Test materials',
      learningInfo: 'Test outcomes'
    })
  });
  console.log('Experiment POST status:', expRes.status);
  const expData = await expRes.json();

  await new Promise(r => setTimeout(r, 1000));

  // 2. Admin creates learning resource in engagement
  console.log('Testing Engagement Resource Creation...');
  const resRes = await fetch('http://localhost:4000/api/engagement/resources', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'Realtime Resource ' + Date.now(),
      kind: 'WORKSHEET',
      subject: 'Physics',
      body: 'Realtime resource body content',
      safetyLevel: 'SUPERVISED',
      isPublished: true
    })
  });
  console.log('Resource POST status:', resRes.status);

  await new Promise(r => setTimeout(r, 1000));

  // 3. Admin updates event
  console.log('Testing Event Update...');
  const eventRes = await fetch('http://localhost:4000/api/events/demo-event-1', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ description: 'Realtime verified ' + Date.now() })
  });
  console.log('Event PUT status:', eventRes.status);

  await new Promise(r => setTimeout(r, 1500));

  console.log('\n--- REALTIME PROPAGATION SUMMARY ---');
  console.log('Types received by user socket:', received);
  const hasExperiments = received.includes('experiments');
  const hasEngagement = received.includes('engagement');
  const hasEvents = received.includes('events');

  console.log('Experiments real-time ok:', hasExperiments);
  console.log('Engagement real-time ok:', hasEngagement);
  console.log('Events real-time ok:', hasEvents);

  userSocket.disconnect();
}

testAllRealtime();
