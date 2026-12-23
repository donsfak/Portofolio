import snapshot from '../data/github-snapshot.json';
import { useNearViewport } from '../lib/useNearViewport';
import { lazy, useEffect, useState } from 'react';
import { DeferredContent } from './DeferredContent';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';

const GitHubCalendar = lazy(() => import('react-github-calendar').then(module => ({
  default: module.GitHubCalendar,
})));

const GITHUB_USERNAME = 'donsfak';
const CACHE_KEY = 'github-stats-cache';
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

interface GithubData {
  followers: number;
  publicRepos: number;
  totalStars: number;
  totalCommits: number;
  recentRepos: RepoInfo[];
}

interface RepoInfo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
}

// Contribution scale in the site's ink (light) and focus-blue (dark) ramps.
// The calendar library takes raw colours, so they cannot be CSS variables.
const CALENDAR_THEME = {
  light: ['#e4e8ef', '#b9c3d6', '#8494b4', '#4a5c86', '#121a2b'],
  dark:  ['#1c2436', '#2e3d63', '#4a63a3', '#7d9cf5', '#c3d2ff'],
};

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Dart: '#00B4AB',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
};

interface Snapshot { data: GithubData; timestamp: number }

function valid(value: unknown): value is Snapshot {
  const { timestamp, data } = (value ?? {}) as Partial<Snapshot>;
  return typeof timestamp === 'number' && Number.isFinite(new Date(timestamp).getTime())
    && timestamp <= Date.now() + 60_000 && !!data
    && [data.followers, data.publicRepos, data.totalStars, data.totalCommits]
      .every(n => Number.isSafeInteger(n) && n >= 0)
    && Array.isArray(data.recentRepos) && data.recentRepos.length <= 4
    && data.recentRepos.every(r => r && typeof r.name === 'string' && /^[\w.-]+$/.test(r.name)
      && (r.description === null || typeof r.description === 'string')
      && (r.language === null || typeof r.language === 'string')
      && typeof r.pushed_at === 'string' && Number.isFinite(Date.parse(r.pushed_at))
      && Number.isSafeInteger(r.stargazers_count));
}

function initialStats(): Snapshot {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    if (valid(cached) && cached.timestamp > snapshot.timestamp) return cached;
  } catch { /* Storage blocked or corrupt. */ }
  return snapshot;
}

export function GithubStats({ theme }: { theme: 'light' | 'dark' }) {
  const { t, i18n } = useTranslation();
  const [calendar, nearCalendar] = useNearViewport<HTMLDivElement>('500px');
  // A CDN response can itself be stale. Check only the cache at mount so
  // applying that response never starts a second request.
  const [initial] = useState(initialStats);
  const [stats, setStats] = useState(initial);
  const { data, timestamp } = stats;

  useEffect(() => {
    if (!nearCalendar || (initial !== snapshot && Date.now() - initial.timestamp < CACHE_TTL)) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    async function refresh() {
      const response = await fetch('/api/github-stats', { signal: controller.signal });
      if (!response.ok) return;
      const next: unknown = await response.json();
      if (controller.signal.aborted || !valid(next) || next.timestamp <= initial.timestamp) return;
      setStats(next);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch { /* Optional cache. */ }
    }
    refresh().catch(() => { /* Keep the dated fallback offline. */ })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [nearCalendar, initial]);

  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  return (
    <section id="github" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('github.title')}</h2>
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer" className="action-link">
          github.com/{GITHUB_USERNAME}
        </a>
      </div>

      <div ref={calendar} className="panel min-h-60 p-5 md:p-8 overflow-x-auto">
        {nearCalendar && (
          <DeferredContent>
            <GitHubCalendar
              username={GITHUB_USERNAME}
              colorScheme={theme}
              theme={CALENDAR_THEME}
              fontSize={12}
              labels={{ totalCount: `{{count}} ${t('github.contributionsLastYear')}` }}
            />
          </DeferredContent>
        )}
      </div>

      <p className="mt-4 text-sm text-slate">
        {t('github.updated')} <time dateTime={new Date(timestamp).toISOString()}>{new Date(timestamp).toLocaleDateString(locale)}</time>
      </p>
      <div className="mt-8 grid md:grid-cols-12 gap-8">
        <dl className="md:col-span-4 grid grid-cols-2 gap-px bg-rule border border-rule rounded-lg overflow-hidden self-start">
          {[
            { label: t('github.followers'), value: data.followers },
            { label: t('github.repos'),     value: data.publicRepos },
            { label: t('github.commits'),   value: data.totalCommits >= 500 ? '500+' : data.totalCommits || '—' },
            { label: t('github.stars'),     value: data.totalStars },
          ].map(({ label, value }) => (
            <div key={label} className="bg-paper-raised p-4">
              <dt className="text-sm text-mute">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="md:col-span-8 border-t border-rule">
          {data.recentRepos.map(repo => (
            <li key={repo.name} className="py-4 border-b border-rule">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <a href={`https://github.com/${GITHUB_USERNAME}/${repo.name}`} target="_blank" rel="noreferrer" className="font-semibold text-link">{repo.name}</a>
                <span className="text-sm text-mute">
                  {t('github.updated')} {new Date(repo.pushed_at).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
                </span>
              </div>
              {repo.description && <p className="mt-1 text-sm text-slate line-clamp-2">{repo.description}</p>}
              {(repo.language || repo.stargazers_count > 0) && (
                <p className="mt-2 flex items-center gap-4 text-sm text-slate">
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" aria-hidden="true"
                        style={{ backgroundColor: LANGUAGE_COLORS[repo.language] ?? 'var(--mute)' }} />
                      {repo.language}
                    </span>
                  )}
                  {repo.stargazers_count > 0 && (
                    <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" aria-hidden="true" />{repo.stargazers_count}</span>
                  )}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
