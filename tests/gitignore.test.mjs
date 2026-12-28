import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('Git ignores environment files but allows the example template', () => {
  const files = ['.env', '.env.local', '.env.production', 'app/.env.staging'];
  const result = spawnSync('git', ['-c', 'core.excludesFile=/dev/null',
    'check-ignore', '--no-index', ...files, '.env.example'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/), files);
});
