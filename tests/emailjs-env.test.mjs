// Unit tests for the EmailJS build guard — run with `npm run test:unit`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkEmailjsEnv } from '../scripts/emailjs-env.mjs';

const VALID = {
  VITE_EMAILJS_SERVICE_ID: 'service_o1a2b3c',
  VITE_EMAILJS_TEMPLATE_ID: 'template_x9y8z7w',
  VITE_EMAILJS_PUBLIC_KEY: 'DSFR1BSpJqW3eRt5y',
};
const problemsFor = overrides => checkEmailjsEnv({ ...VALID, ...overrides });

test('no EmailJS variable at all is valid (mailto fallback)', () => {
  assert.deepEqual(checkEmailjsEnv({}), []);
  assert.deepEqual(checkEmailjsEnv({ VITE_EMAILJS_SERVICE_ID: '', VITE_EMAILJS_TEMPLATE_ID: '', VITE_EMAILJS_PUBLIC_KEY: '' }), []);
});

test('three real-looking values are valid', () => {
  assert.deepEqual(checkEmailjsEnv(VALID), []);
  // Custom ids chosen in the EmailJS dashboard are accepted too
  assert.deepEqual(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'gmail-portfolio', VITE_EMAILJS_TEMPLATE_ID: 'contact_form' }), []);
  // The CI build's dummy values must keep passing
  assert.deepEqual(checkEmailjsEnv({ VITE_EMAILJS_SERVICE_ID: 'service_ci', VITE_EMAILJS_TEMPLATE_ID: 'template_ci', VITE_EMAILJS_PUBLIC_KEY: 'pk_ci_dummy_0001' }), []);
});

test('the exact values that broke production are rejected', () => {
  const p = checkEmailjsEnv({ VITE_EMAILJS_SERVICE_ID: 'service_…', VITE_EMAILJS_TEMPLATE_ID: 'template_…', VITE_EMAILJS_PUBLIC_KEY: 'Public Key' });
  assert.equal(p.length, 3);
  assert.ok(p.every(msg => /texte d'exemple ou un libellé/.test(msg)));
});

test('a partial setup is rejected and names the missing variable', () => {
  const p = checkEmailjsEnv({ VITE_EMAILJS_SERVICE_ID: VALID.VITE_EMAILJS_SERVICE_ID });
  assert.equal(p.length, 2);
  assert.match(p.join('\n'), /VITE_EMAILJS_TEMPLATE_ID manque/);
  assert.match(p.join('\n'), /VITE_EMAILJS_PUBLIC_KEY manque/);
});

test('copy-paste mistakes are rejected with a specific reason', () => {
  assert.match(problemsFor({ VITE_EMAILJS_PUBLIC_KEY: ' DSFR1BSpJqW3eRt5y' })[0], /espace/);
  assert.match(problemsFor({ VITE_EMAILJS_PUBLIC_KEY: '"DSFR1BSpJqW3eRt5y"' })[0], /guillemets/);
  assert.match(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'service_...' })[0], /texte d'exemple/);
  assert.match(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'Service ID' })[0], /libellé/);
  assert.match(problemsFor({ VITE_EMAILJS_TEMPLATE_ID: 'votre_template' })[0], /libellé/);
  assert.match(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'svc' })[0], /forme d'un identifiant/);
  assert.match(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'service id 2' })[0], /forme d'un identifiant/);
  assert.match(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'service/abc123' })[0], /forme d'un identifiant/);
});

test("EmailJS docs placeholders (YOUR_SERVICE_ID…) are rejected", () => {
  const p = checkEmailjsEnv({ VITE_EMAILJS_SERVICE_ID: 'YOUR_SERVICE_ID', VITE_EMAILJS_TEMPLATE_ID: 'YOUR_TEMPLATE_ID', VITE_EMAILJS_PUBLIC_KEY: 'YOUR_PUBLIC_KEY' });
  assert.equal(p.length, 3);
});

test('real random ids that happen to contain id/key/your are accepted', () => {
  assert.deepEqual(problemsFor({ VITE_EMAILJS_SERVICE_ID: 'service_id8x2kq' }), []);
  assert.deepEqual(problemsFor({ VITE_EMAILJS_TEMPLATE_ID: 'template_keyz12' }), []);
  assert.deepEqual(problemsFor({ VITE_EMAILJS_PUBLIC_KEY: 'YourKey9Xa7bQ2' }), []);
  assert.deepEqual(problemsFor({ VITE_EMAILJS_PUBLIC_KEY: 'pUbLiCkEy12345x' }), []);
});
