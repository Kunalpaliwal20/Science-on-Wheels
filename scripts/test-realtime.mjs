import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { io } = require('socket.io-client');

async function testSocket() {
  const adminRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin#Sow2026!' })
  });
  const adminData = await adminRes.json();

  const userRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'user', password: 'School#User2026!' })
  });
  const userData = await userRes.json();

  console.log('Admin token:', !!adminData.token, '| User token:', !!userData.token);

  const userSocket = io('http://localhost:4000', {
    auth: { token: userData.token }
  });

  let receivedEvent = null;

  userSocket.on('connect', () => {
    console.log('User socket connected! ID:', userSocket.id);
  });

  userSocket.on('connect_error', (err) => {
    console.error('User socket connect error:', err.message);
  });

  userSocket.on('connected', (data) => {
    console.log('User received welcome:', data);
  });

  userSocket.on('data:changed', (event) => {
    console.log('User received data:changed event:', event);
    receivedEvent = event;
  });

  await new Promise(r => setTimeout(r, 1000));

  // Admin updates an event via API
  console.log('Admin calling PUT /api/events/demo-event-1 to update description...');
  const updateRes = await fetch('http://localhost:4000/api/events/demo-event-1', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminData.token}`
    },
    body: JSON.stringify({
      description: 'Real-time test ' + Date.now()
    })
  });
  console.log('Admin update status:', updateRes.status);

  await new Promise(r => setTimeout(r, 2000));

  console.log('Received event result:', receivedEvent);

  userSocket.disconnect();
}
testSocket();
