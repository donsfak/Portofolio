import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../api/github-stats.js';
import snapshot from '../src/data/github-snapshot.json' with { type: 'json' };

const repo = { private: false, name: 'public', description: null, language: 'JS',
  stargazers_count: 3, pushed_at: '2026-01-01T00:00:00Z', extra: 'omit' };

function setup(t, overrides = {}) {
  const handler = createHandler();
  const headers = {};
  const res = {
    setHeader(key, value) { headers[key] = value; },
    status(code) { assert.equal(code, 200); return this; },
    json(body) { return { headers, body }; },
  };
  t.mock.method(globalThis, 'fetch', async url => {
    const path = new URL(url).pathname;
    const fixture = overrides[path];
    if (fixture) return fixture();
    return Response.json(path.endsWith('/repos') ? [repo, repo] :
      path.includes('search') ? { total_count: 35 } : { followers: 10, public_repos: 2 });
  });
  return () => handler({ method: 'GET' }, res);
}

test('stats aggregate only public fields and advertise shared caching', async t => {
  const { body, headers } = await setup(t)();
  assert.equal(body.data.totalStars, 6);
  assert.equal(body.data.totalCommits, 35);
  assert.equal(body.data.recentRepos[0].extra, undefined);
  assert.match(headers['Cache-Control'], /s-maxage=1800/);
});

for (const [name, fail] of Object.entries({
  forbidden: () => new Response(null, { status: 403 }),
  offline: () => { throw new Error('network'); },
  malformed: () => Response.json({}),
  private: () => Response.json([{ ...repo, private: true }]),
})) {
  test(`stats preserve the snapshot date on ${name}`, async t => {
    const { body, headers } = await setup(t, { '/users/donsfak/repos': fail })();
    assert.deepEqual(body, snapshot);
    assert.match(headers['Cache-Control'], /s-maxage=60,/);
  });
}

test('search failure does not discard repo totals', async t => {
  const { body } = await setup(t, { '/search/commits': () => new Response(null, { status: 429 }) })();
  assert.equal(body.data.totalStars, 6);
  assert.equal(body.data.totalCommits, snapshot.data.totalCommits);
});

test('concurrent misses share one refresh and failures keep newer statistics', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  let attempts = 0;
  const get = setup(t, {
    '/users/donsfak': () => ++attempts === 1
      ? Response.json({ followers: 42, public_repos: 2 })
      : new Response(null, { status: 403 }),
  });
  const batch = await Promise.all(Array.from({ length: 8 }, get));
  assert.equal(attempts, 1);
  assert.ok(batch.every(r => r.body.data.followers === 42));
  t.mock.timers.tick(1790_000);
  assert.match((await get()).headers['Cache-Control'], /s-maxage=10,/);
  t.mock.timers.tick(10_000);
  const fallback = await get();
  assert.deepEqual(fallback.body, batch[0].body);
  assert.equal(attempts, 2);
  t.mock.timers.tick(59_000);
  await get();
  assert.equal(attempts, 2);
  t.mock.timers.tick(1000);
  await get();
  assert.equal(attempts, 3);
});
