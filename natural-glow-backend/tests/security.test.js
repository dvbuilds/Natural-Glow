import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

const api = (path) => `/api/v1${path}`;

describe('security configuration', () => {
  it('sends hardened security headers and hides the framework', async () => {
    const res = await request(app).get(api('/health'));
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
    expect(res.headers['content-security-policy']).toContain("default-src 'none'");
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('rejects HTTP methods outside the allow-list', async () => {
    const res = await request(app).trace(api('/services'));
    expect(res.status).toBe(405);
    expect(res.body.code).toBe('METHOD_NOT_ALLOWED');
    expect(res.headers.allow).toContain('GET');
  });

  it('does not echo the requested path in a 404', async () => {
    const res = await request(app).get(api('/definitely-not-a-route'));
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Route not found');
  });
});