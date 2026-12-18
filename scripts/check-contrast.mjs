// WCAG 2.1 contrast guard for the design tokens. Reads the colour values from
// src/index.css (:root, .dark, .band-marker) and checks every text/background
// pair the UI actually uses. Run with `npm run lint:contrast` (also in CI).
import { readFileSync } from 'node:fs';

const css = readFileSync('src/index.css', 'utf8');

/** Collect `--name: #hex;` declarations inside the first block opened by `selector {`. */
function tokens(selector) {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`Block not found: ${selector}`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6,8})/g)].map(m => [m[1], m[2]]));
}

const rgba = h => {
  const x = h.slice(1);
  return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)).concat(x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1);
};
const over = (fg, bg) => { const f = rgba(fg), b = rgba(bg); return f.slice(0, 3).map((c, i) => c * f[3] + b[i] * (1 - f[3])); };
const lum = rgb => {
  const [r, g, b] = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (fg, bg) => {
  const a = lum(over(fg, bg)), b = lum(rgba(bg).slice(0, 3));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

// [foreground token, background token, minimum ratio, where it is used]
const TEXT = 4.5, LARGE_OR_UI = 3;
const PAIRS = [
  ['ink', 'paper', TEXT, 'body text'],
  ['slate', 'paper', TEXT, 'secondary text'],
  ['mute', 'paper', TEXT, 'dates, labels'],
  ['slate', 'paper-raised', TEXT, 'text in panels'],
  ['mute', 'paper-raised', TEXT, 'placeholders'],
  ['danger', 'paper-raised', TEXT, 'field errors'],
  ['danger', 'danger-soft', TEXT, 'error summary'],
  ['marker-ink', 'marker', TEXT, 'marked results'],
  ['paper', 'ink', TEXT, 'primary button'],
  ['focus', 'paper', LARGE_OR_UI, 'focus ring'],
  ['success', 'paper', LARGE_OR_UI, 'availability dot'],
  ['band-ink', 'band', TEXT, 'ink band text'],
  ['band-mute', 'band', TEXT, 'ink band labels'],
  ['marker', 'band', LARGE_OR_UI, 'key figures (large)'],
  ['tile-ink', 'tile', TEXT, 'skill monograms'],
  // Not checked: tile edge vs page. Every logo has its name next to it, so the
  // tile outline carries no information (WCAG 1.4.11 does not apply).
];
// Inside the marker band the light palette is re-declared on the theme's marker
const BAND_PAIRS = [
  ['ink', 'marker', TEXT, 'contact heading'],
  ['slate', 'marker', TEXT, 'contact text'],
  ['mute', 'marker', TEXT, 'contact labels'],
  ['mute', 'paper-raised', TEXT, 'form placeholders'],
  ['danger', 'paper-raised', TEXT, 'form errors'],
];

const light = tokens(':root');
const themes = { light, dark: { ...light, ...tokens('.dark') } };
const band = tokens('.band-marker');

let failures = 0;
const check = (theme, pairs, palette) => {
  for (const [fg, bg, min, use] of pairs) {
    const a = palette[fg], b = palette[bg];
    if (!a || !b) { console.log(`?    ${theme}: missing token --${!a ? fg : bg}`); failures++; continue; }
    const r = ratio(a, b);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2).padStart(5)}:1 ≥ ${min}  ${theme.padEnd(12)} --${fg} on --${bg}  (${use})`);
  }
};

for (const [name, palette] of Object.entries(themes)) {
  check(name, PAIRS, palette);
  check(`${name}/band`, BAND_PAIRS, { ...band, marker: palette.marker });
}

if (failures) {
  console.error(`\n✖ ${failures} contrast pair(s) below WCAG AA. Adjust the tokens in src/index.css.`);
  process.exit(1);
}
console.log(`\n✓ all token pairs meet WCAG AA in light and dark`);
