// Builds public/assets/CV_Falibeta_Soro.pdf from cv/cv-fr.html with headless
// Chromium (playwright-core). Run with `npm run cv`; fails if the CV no longer
// fits on one A4 page or a web font did not load.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SOURCE = resolve('cv/cv-fr.html');
const OUTPUT = resolve('public/assets/CV_Falibeta_Soro.pdf');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(SOURCE).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const fontOk = await page.evaluate(() => document.fonts.check('800 27pt Archivo'));
  if (!fontOk) throw new Error('Archivo did not load (network?): the PDF would fall back to Arial.');

  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  if (pages !== 1) throw new Error(`The CV runs over ${pages} pages: shorten it to fit one A4 page.`);

  writeFileSync(OUTPUT, pdf);
  console.log(`✓ ${OUTPUT} (${Math.round(pdf.length / 1024)} KB, 1 page)`);
} finally {
  await browser.close();
}
