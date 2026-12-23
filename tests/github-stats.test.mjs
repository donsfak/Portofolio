import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/github-stats.js';
import snapshot from '../src/data/github-snapshot.json' with { type: 'json' };

const repo = { private: false, name: 'public', description: null, language: 'JS',
  stargazers_count: 3, pushed_at: '2026-01-01T00:00:00Z', extra: 'omit' };

async function query(t, overrides = {}) {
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
  return handler({ method: 'GET' }, res);
}

test('stats aggregate only public fields and advertise shared caching', async t => {
  const { body, headers } = await query(t);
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
    const { body, headers } = await query(t, { '/users/donsfak/repos': fail });
    assert.deepEqual(body, snapshot);
    assert.match(headers['Cache-Control'], /s-maxage=60,/);
  });
}

test('search failure does not discard repo totals', async t => {
  const { body } = await query(t, { '/search/commits': () => new Response(null, { status: 429 }) });
  assert.equal(body.data.totalStars, 6);
  assert.equal(body.data.totalCommits, snapshot.data.totalCommits);
});
