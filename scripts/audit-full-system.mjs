const API = 'http://localhost:4000/api';

const results = {
  passed: [],
  failed: []
};

async function req(name, path, options = {}) {
  const start = Date.now();
  try {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    const duration = Date.now() - start;
    let data = null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => null);
    }

    const item = { name, path, status: res.status, duration, ok: res.ok, data };
    if (res.ok) {
      results.passed.push(item);
      console.log(`[PASS] ${res.status} ${name} (${duration}ms)`);
    } else {
      results.failed.push(item);
      console.log(`[FAIL] ${res.status} ${name} (${duration}ms):`, typeof data === 'string' ? data.slice(0, 120) : JSON.stringify(data));
    }
    return item;
  } catch (err) {
    const duration = Date.now() - start;
    const item = { name, path, status: 'NETWORK_ERROR', duration, ok: false, error: err.message };
    results.failed.push(item);
    console.log(`[ERR ] ${name} (${duration}ms):`, err.message);
    return item;
  }
}

async function run() {
  console.log('=== VERIFYING REAL SYSTEM ENDPOINTS ===\n');

  // 1. Auth
  const adminAuth = await req('Admin Login', '/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin', password: 'Admin#Sow2026!' })
  });
  const adminHeaders = { Authorization: `Bearer ${adminAuth.data.token}` };

  const userAuth = await req('User Login', '/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'user', password: 'School#User2026!' })
  });
  const userHeaders = { Authorization: `Bearer ${userAuth.data.token}` };

  await req('Registration Options', '/auth/registration-options');

  // 2. Dashboards
  await req('Admin Dashboard', '/dashboard/admin', { headers: adminHeaders });
  await req('Admin Dashboard Reports', '/dashboard/reports', { headers: adminHeaders });

  // 3. Events
  const events = await req('Admin Events', '/events', { headers: adminHeaders });
  await req('User Events', '/events', { headers: userHeaders });
  await req('User My Registrations', '/events/my-registrations', { headers: userHeaders });
  await req('Admin Registrations All', '/events/registrations/all', { headers: adminHeaders });

  // 4. Education
  await req('Education Options', '/education/options', { headers: adminHeaders });
  const participants = await req('Education Participants', '/education/participants', { headers: userHeaders });
  if (events.data?.[0]?.id) {
    await req('Education Event Details', `/education/events/${events.data[0].id}`, { headers: adminHeaders });
  }
  if (participants.data?.[0]?.id) {
    await req('Participant History', `/education/participants/${participants.data[0].id}/history`, { headers: userHeaders });
  }

  // 5. Engagement
  await req('Engagement Overview', '/engagement/overview', { headers: adminHeaders });
  await req('Engagement Resources', '/engagement/resources', { headers: adminHeaders });
  await req('Engagement Assignments', '/engagement/assignments', { headers: adminHeaders });
  const certs = await req('Engagement Certificates', '/engagement/certificates', { headers: adminHeaders });
  await req('Engagement Inbox', '/engagement/inbox', { headers: userHeaders });
  await req('Engagement Announcements', '/engagement/announcements', { headers: adminHeaders });
  if (certs.data?.[0]?.publicCode) {
    await req('Verify Certificate', `/engagement/verify/${certs.data[0].publicCode}`);
  }

  // 6. Experiments
  const exps = await req('Experiments List', '/experiments', { headers: userHeaders });
  if (exps.data?.[0]?.id) {
    await req('Experiment Details', `/experiments/${exps.data[0].id}`, { headers: userHeaders });
  }

  // 7. Quizzes
  const quizzes = await req('Quizzes List', '/quizzes', { headers: userHeaders });
  await req('Quiz History', '/quizzes/history', { headers: userHeaders });
  await req('Quiz Daily Leaderboard', '/quizzes/leaderboard/daily', { headers: userHeaders });

  // 8. Games
  await req('Games List', '/games', { headers: userHeaders });
  await req('Games User Profile', '/games/user-profile', { headers: userHeaders });
  await req('Games Leaderboard', '/games/leaderboard', { headers: userHeaders });

  // 9. Feedback
  await req('Feedback Template', '/feedback/template', { headers: userHeaders });
  await req('Admin Feedback', '/feedback', { headers: adminHeaders });

  // 10. Insights
  await req('Insights Data', '/insights', { headers: adminHeaders });
  await req('Insights Reports', '/insights/reports', { headers: adminHeaders });

  // 11. Reports
  await req('Reports Snapshots', '/reports', { headers: adminHeaders });

  // 12. Users
  await req('Users Directory', '/users', { headers: adminHeaders });
  await req('School Coordinators', '/users/school-coordinators', { headers: userHeaders });

  console.log('\n=== REAL ENDPOINT AUDIT COMPLETE ===');
  console.log(`Passed: ${results.passed.length}`);
  console.log(`Failed: ${results.failed.length}`);
}

run().catch(console.error);
