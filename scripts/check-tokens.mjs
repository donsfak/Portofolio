// Design-token guard: fails when a component hardcodes a value the design
// system already owns. Run with `npm run lint:tokens` (also runs in CI).
// Legitimate exceptions (e.g. third-party brand colours) go in ALLOW below.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'src';
const RULES = [
  { re: /\b[a-z:-]*\[#[0-9a-fA-F]{3,8}\]/g, why: 'hex colour in an arbitrary class — add a --color-* token in src/index.css' },
  { re: /\brgba?\(\s*\d/g, why: 'raw rgb()/rgba() — use a token or color-mix(var(--color-*))' },
  { re: /\btext-\[\d+px\]/g, why: 'pixel font size — use the type scale (text-2xs, text-body, text-sm…)' },
  { re: /\bshadow-\[[^\]]*rgba?\(/g, why: 'arbitrary shadow — use shadow-glow* / shadow-dot tokens' },
];
// Files allowed to carry raw colours, with the reason
const ALLOW = new Map([
  ['src/components/GithubStats.tsx', 'GitHub language and contribution colours mirror github.com'],
]);

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(name)) files.push(p);
  }
})(ROOT);

let violations = 0;
for (const file of files) {
  if (ALLOW.has(file)) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const { re, why } of RULES) {
      for (const m of line.matchAll(re)) {
        violations++;
        console.log(`${file}:${i + 1}  ${m[0]}  → ${why}`);
      }
    }
  });
}

if (violations) {
  console.error(`\n✖ ${violations} hardcoded design value(s). See DESIGN_SYSTEM.md.`);
  process.exit(1);
}
console.log(`✓ ${files.length} files, no hardcoded design values`);
