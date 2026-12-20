/** Decorative point field. The measured scores live in KeyFigures. */
const rows = Array.from({ length: 32 }, (_, row) => {
  const phase = row / 31;
  return Array.from({ length: 81 }, (_, i) => {
    const x = i * 10;
    const y = 160 + 160 * phase + 87 * Math.sin(x / 113 + phase * 3) + 40 * Math.cos(x / 68 - phase);
    return (i ? 'L' : 'M') + x + ' ' + y.toFixed(1);
  }).join('');
});

export function Signal() {
  return (
    <svg className="signal" viewBox="0 0 800 480" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeDasharray="0.1 7">
      {rows.map((d, i) => <path key={i} d={d} strokeWidth={1 + i / 24} />)}
    </svg>
  );
}
