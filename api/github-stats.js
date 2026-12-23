import snapshot from '../src/data/github-snapshot.json' with { type: 'json' };

const account = 'donsfak';
const count = n => Number.isSafeInteger(n) && n >= 0;

async function github(path, signal) {
  const response = await fetch('https://api.github.com/' + path, {
    signal,
    headers: { 'User-Agent': 'donsfak-portfolio', Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error('GitHub HTTP ' + response.status);
  return response.json();
}

async function loadStats() {
  const signal = AbortSignal.timeout(4000);
  const [user, repos, commits] = await Promise.all([
    github(`users/${account}`, signal),
    github(`users/${account}/repos?type=owner&sort=pushed&per_page=100`, signal),
    github(`search/commits?q=author:${account}+is:public&per_page=1`, signal).catch(() => null),
  ]);
  if (!count(user.followers) || !count(user.public_repos) || !Array.isArray(repos)
    || repos.some(r => r.private !== false || !count(r.stargazers_count))) {
    throw new Error('Invalid GitHub response');
  }
  return {
    timestamp: Date.now(),
    data: {
      followers: user.followers,
      publicRepos: user.public_repos,
      totalStars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
      totalCommits: count(commits?.total_count) ? commits.total_count : snapshot.data.totalCommits,
      recentRepos: repos.slice(0, 4).map(({ name, description, language, pushed_at, stargazers_count }) =>
        ({ name, description, language, pushed_at, stargazers_count })),
    },
  };
}

// One refresh per warm instance, even across simultaneous CDN misses.
// No IP addresses or request-specific keys are retained.
export function createHandler() {
  let latest = snapshot;
  let expiresAt = 0;
  let pending;

  async function refresh() {
    try {
      latest = await loadStats();
      expiresAt = Date.now() + 30 * 60_000;
    } catch {
      // Retain the last successful response and back off even on a cold start.
      expiresAt = Date.now() + 60_000;
    } finally {
      pending = undefined;
    }
  }

  return async function handler(req, res) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).end();
    }
    if (Date.now() >= expiresAt) {
      pending ??= refresh();
      await pending;
    }
    // Do not renew the full CDN lifetime on a warm cache hit.
    const ttl = Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000));
    res.setHeader('Cache-Control', `public, max-age=${Math.min(ttl, 60)}, s-maxage=${ttl}, stale-while-revalidate=86400`);
    return res.status(200).json(latest);
  };
}

export default createHandler();
