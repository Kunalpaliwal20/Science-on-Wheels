import axios from 'axios';

async function measure() {
  const t0 = Date.now();
  const login = await axios.post('http://localhost:4000/api/auth/login', { username: 'user', password: 'School#User2026!' });
  console.log(`Login: ${Date.now() - t0}ms`);
  const token = login.data.token;
  const headers = { Authorization: 'Bearer ' + token };

  const endpoints = [
    '/events',
    '/experiments',
    '/events/my-registrations',
    '/users/school-coordinators',
    '/games/user-profile',
    '/games',
    '/games/leaderboard',
    '/quizzes',
    '/education/event-options'
  ];

  console.log('\n--- FIRST PASS (COLD / INITIAL) ---');
  for (const ep of endpoints) {
    const start = Date.now();
    try {
      const res = await axios.get(`http://localhost:4000/api${ep}`, { headers });
      console.log(`[${res.status}] GET ${ep}: ${Date.now() - start}ms`);
    } catch (err) {
      console.log(`[ERR] GET ${ep}: ${Date.now() - start}ms - ${err.message}`);
    }
  }

  console.log('\n--- SECOND PASS (WARM / IN-MEMORY CACHE) ---');
  for (const ep of endpoints) {
    const start = Date.now();
    try {
      const res = await axios.get(`http://localhost:4000/api${ep}`, { headers });
      console.log(`[${res.status}] GET ${ep}: ${Date.now() - start}ms`);
    } catch (err) {
      console.log(`[ERR] GET ${ep}: ${Date.now() - start}ms - ${err.message}`);
    }
  }
}

measure().catch(console.error);
