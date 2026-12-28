import test from 'node:test';
import assert from 'node:assert/strict';
import { runAudit } from '../scripts/lighthouse.mjs';

const traceError = 'Runtime error encountered: Could not record trace. (NO_NAVSTART)\n';

test('retries only the missing trace and stops at the first valid run', () => {
  let calls = 0;
  runAudit(() => ++calls === 1 ? { status: 1, stderr: traceError } : { status: 0 });
  assert.equal(calls, 2);
});

test('fails after three missing traces', () => {
  let calls = 0;
  assert.throws(() => runAudit(() => {
    calls++;
    return { status: 1, stderr: traceError };
  }), /NO_NAVSTART/);
  assert.equal(calls, 3);
});

test('other errors fail immediately', () => {
  let calls = 0;
  assert.throws(() => runAudit(() => {
    calls++;
    return { status: 1, stderr: 'Runtime error encountered: (NO_FCP)' };
  }), /NO_FCP/);
  assert.equal(calls, 1);
});

test('a missing trace cannot mask another runtime error', () => {
  let calls = 0;
  assert.throws(() => runAudit(() => {
    calls++;
    return { status: 1, stderr: 'Runtime error encountered: (NO_FCP)\n' + traceError };
  }), /NO_FCP/);
  assert.equal(calls, 1);
});
