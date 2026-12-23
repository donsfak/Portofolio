/** Decorative point field. The measured scores live in KeyFigures. */
const rows = Array.from({ length: 32 }, (_, row) => {
  const phase = row / 31;
  return Array.from({ length: 81 }, (_, i) => {
    const x = i * 10;
    const y = 160 + 160 * phase + 87 * Math.sin(x / 113 + phase * 3) + 40 * Math.cos(x / 68 - phase);
    return (i ? 'L' : 'M') + x + ' ' + y.toFixed(1);
  }).join('');
});

// Generate once in Vite, outside the browser's critical rendering path.
export const signal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" fill="none" stroke="black" stroke-linecap="round" stroke-dasharray="0.1 7">
${rows.map((d, i) => `<path d="${d}" stroke-width="${1 + i / 24}"/>`).join('')}
</svg>`;
