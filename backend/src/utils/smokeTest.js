/**
 * End-to-end API smoke test script (run with the backend server running).
 * Usage:
 *   BASE_URL=http://localhost:5000/api ADMIN_EMAIL=admin@election.com ADMIN_PASSWORD=your_pass node src/utils/smokeTest.js
 *
 * Tests read-only endpoints, auth enforcement, role isolation, and invalid request handling
 * without creating permanent fake votes or modifying election records.
 */
const BASE_URL = (process.env.BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const results = [];
const assert = (name, condition, details = '') => {
    results.push({ name, pass: Boolean(condition), details });
    const icon = condition ? 'PASS' : 'FAIL';
    console.log(`[${icon}] ${name}${details ? ` — ${details}` : ''}`);
};

const req = async (path, options = {}) => {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });
    const body = await res.json().catch(() => ({}));
    return { status: res.status, body };
};

const run = async () => {
    console.log(`Running API smoke tests against ${BASE_URL}\n`);

    // 1. Health check
    const health = await req('/health');
    assert('GET /health returns 200 & connected DB', health.status === 200 && health.body.database === 'connected', `status=${health.status}, db=${health.body.database}`);

    // 2. Public election status & results
    const status = await req('/results/status');
    assert('GET /results/status returns 200', status.status === 200 && status.body.success === true);

    const pubResults = await req('/results');
    assert('GET /results returns 200 & array', pubResults.status === 200 && Array.isArray(pubResults.body.data?.results));

    const leading = await req('/results/leading');
    assert('GET /results/leading returns 200', leading.status === 200 && leading.body.success === true);

    // 3. 404 handling
    const missing = await req('/does-not-exist');
    assert('Unknown route returns 404 JSON', missing.status === 404 && missing.body.success === false);

    // 4. Protected routes reject unauthenticated calls
    const unauthVoter = await req('/voters/profile');
    assert('GET /voters/profile rejects unauthenticated (401)', unauthVoter.status === 401);

    const unauthVote = await req('/voters/vote', { method: 'POST', body: JSON.stringify({ party_id: 1 }) });
    assert('POST /voters/vote rejects unauthenticated (401)', unauthVote.status === 401);

    const unauthAdmin = await req('/admin/stats');
    assert('GET /admin/stats rejects unauthenticated (401)', unauthAdmin.status === 401);

    // 5. Validation errors return 400
    const badLogin = await req('/voters/login', {
        method: 'POST',
        body: JSON.stringify({ fayda_id: 'x', date_of_birth: 'not-a-date' })
    });
    assert('POST /voters/login rejects malformed input (400)', badLogin.status === 400);

    const badAdminLogin = await req('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'not-email', password: '123' })
    });
    assert('POST /admin/login rejects malformed input (400)', badAdminLogin.status === 400);

    // 6. Optional admin login & role-isolation check (only if env vars supplied)
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
        const adminLogin = await req('/admin/login', {
            method: 'POST',
            body: JSON.stringify({
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD
            })
        });
        assert('POST /admin/login succeeds with configured admin', adminLogin.status === 200 && Boolean(adminLogin.body.data?.token));

        if (adminLogin.body.data?.token) {
            const token = adminLogin.body.data.token;
            const stats = await req('/admin/stats', { headers: { Authorization: `Bearer ${token}` } });
            assert('GET /admin/stats succeeds for admin (200)', stats.status === 200);

            const adminOnVoterRoute = await req('/voters/profile', { headers: { Authorization: `Bearer ${token}` } });
            assert('Admin token rejected on GET /voters/profile (403)', adminOnVoterRoute.status === 403, `status=${adminOnVoterRoute.status}`);
        }
    } else {
        console.log('[SKIP] Admin auth & role-isolation tests (set ADMIN_EMAIL and ADMIN_PASSWORD to run)');
    }

    const failed = results.filter((r) => !r.pass);
    console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed.`);
    process.exit(failed.length > 0 ? 1 : 0);
};

run().catch((err) => {
    console.error('Smoke test crashed:', err.message);
    process.exit(1);
});
