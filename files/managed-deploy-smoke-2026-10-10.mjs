// Local production smoke check. Uses an intentionally unreachable, non-secret database.
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3199'], {
  cwd: process.cwd(), windowsHide: true,
  env: { ...process.env, NODE_ENV: 'production', DATABASE_URL: 'postgres://smoke:smoke@127.0.0.1:1/smoke', DATABASE_SSL_CA: '', RENDER: '' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let output = '';
child.stdout.on('data', (chunk) => { output += chunk; });
child.stderr.on('data', (chunk) => { output += chunk; });
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server readiness timed out')), 15_000);
    child.once('exit', () => { clearTimeout(timeout); reject(new Error('Server exited before readiness')); });
    child.stdout.on('data', () => { if (output.includes('Ready in')) { clearTimeout(timeout); resolve(); } });
  });
  const login = await fetch('http://127.0.0.1:3199/login', { signal: AbortSignal.timeout(15_000) });
  assert.equal(login.status, 200);
  console.log('Native production server: login returns HTTP 200.');
  const health = await fetch('http://127.0.0.1:3199/api/health', { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
  assert.equal(health.status, 503);
  assert.deepEqual(await health.json(), { status: 'unavailable' });
  console.log('Health route: HTTP 503 with no redirect or database details when PostgreSQL is unavailable.');
} catch (error) {
  console.error(output);
  throw error;
} finally {
  child.kill();
}
