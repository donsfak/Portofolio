import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import config from '../vercel.json' with { type: 'json' };

const headers = new Map(config.headers[0].headers.map(({ key, value }) => [key, value]));
const csp = headers.get('Content-Security-Policy');

test('Vercel protects all routes, including the CV and public API', () => {
  assert.equal(config.headers[0].source, '/(.*)');
  assert.equal(headers.get('X-Frame-Options'), 'DENY');
  assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(headers.get('Cross-Origin-Opener-Policy'), 'same-origin');
  const permissions = headers.get('Permissions-Policy').split(', ');
  for (const feature of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) {
    assert.ok(permissions.includes(feature + '=()'));
  }
});

test('HTTP policy adds framing protection to the static HTML policy', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const fallback = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)?.[1];
  assert.equal(csp, fallback + "; frame-ancestors 'none'");
  const directives = csp.split('; ');
  for (const rule of ["default-src 'self'", "script-src 'self'", "script-src-attr 'none'",
    "frame-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
    "connect-src 'self' https://github-contributions-api.jogruber.de https://api.emailjs.com"]) {
    assert.ok(directives.includes(rule), rule);
  }
});
