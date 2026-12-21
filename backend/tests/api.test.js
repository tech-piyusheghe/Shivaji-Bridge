import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

function startServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

test('GET /api/health returns ok', async () => {
  const { server, baseUrl } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'shivaji-brigade-backend');
  } finally {
    server.close();
  }
});

test('Protected admin routes reject unauthenticated requests with 401', async () => {
  const { server, baseUrl } = await startServer();
  try {
    const endpoints = [
      ['GET', '/api/admin/overview'],
      ['GET', '/api/events/admin/all'],
      ['POST', '/api/events'],
      ['POST', '/api/gallery'],
      ['POST', '/api/activities'],
      ['POST', '/api/team'],
      ['PUT', '/api/settings'],
      ['GET', '/api/contact/admin/all'],
      ['GET', '/api/volunteers/admin/all'],
      ['POST', '/api/storage/upload'],
      ['POST', '/api/storage/upload-multiple'],
    ];

    for (const [method, path] of endpoints) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
    }
  } finally {
    server.close();
  }
});

test('Public contact and volunteer validation rejects incomplete payloads with 400', async () => {
  const { server, baseUrl } = await startServer();
  try {
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: 'Test', mobile: '123', message: 'Hi' }),
    });
    assert.equal(contactRes.status, 400);

    const volRes = await fetch(`${baseUrl}/api/volunteers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Test User',
        mobile: '9876543210',
        age: '25',
        address: 'Nagpur',
        interest_areas: [],
      }),
    });
    assert.equal(volRes.status, 400);
  } finally {
    server.close();
  }
});

test('Unknown route returns 404 JSON error', async () => {
  const { server, baseUrl } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/non-existent`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.match(body.error, /Route not found/);
  } finally {
    server.close();
  }
});
