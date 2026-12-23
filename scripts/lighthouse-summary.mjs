import { appendFileSync, readFileSync } from 'node:fs';

const [, , profile, directory] = process.argv;
if (!['mobile', 'desktop'].includes(profile)) throw new Error('Unknown Lighthouse profile');
const runs = [1, 2, 3].map(i => {
  const report = JSON.parse(readFileSync(`${directory}/${profile}${i}.report.json`, 'utf8'));
  if (report.runtimeError || report.configSettings.formFactor !== profile) {
    throw new Error(report.runtimeError?.message ?? 'Unexpected profile');
  }
  return report;
});

const rows = [
  '## Lighthouse · ' + profile,
  '| Metric | Median | Target |',
  '| --- | ---: | ---: |',
];

function measure(label, read, target, minimum = true) {
  const values = runs.map(read);
  if (!values.every(Number.isFinite)) throw new Error('Missing metric ' + label);
  const median = values.sort((a, b) => a - b)[1];
  const missed = minimum ? median < target : median > target;
  const goal = (minimum ? '≥ ' : '≤ ') + target;
  rows.push(`| ${label} | ${Number(median.toFixed(3))} | ${goal} |`);
  if (missed) console.log(`::warning::${profile} · ${label} · ${Number(median.toFixed(3))} (target ${goal})`);
}

for (const id of ['performance', 'accessibility', 'best-practices', 'seo']) {
  const target = id === 'performance' ? (profile === 'mobile' ? 95 : 98) : 100;
  measure(id, r => {
    const score = r.categories[id].score;
    return score == null ? NaN : Math.round(score * 100);
  }, target);
}
measure('LCP (ms)', r => r.audits['largest-contentful-paint'].numericValue, 2500, false);
measure('CLS', r => r.audits['cumulative-layout-shift'].numericValue, 0.1, false);
if (profile === 'mobile') {
  measure('TBT (ms)', r => r.audits['total-blocking-time'].numericValue, 200, false);
}
const summary = rows.join('\n') + '\n';
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
else console.log(summary);
